<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;
if (!defined("PYTHAGORAS_ENTRY")) { http_response_code(404); exit; }

function jsonResponse(mixed $data,int $status=200): never {
    $body=serial($data);
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo $body;
    exit;
}
function jsonRequest(): array {
    if ((int)($_SERVER['CONTENT_LENGTH']??0)>8192) failure('request_too_large',413);
    $content=(string)($_SERVER['CONTENT_TYPE']??'');
    if (strtolower(trim(explode(';',$content,2)[0]))!=='application/json') failure('invalid_content_type',415);
    $raw=file_get_contents('php://input',false,null,0,8193);
    if ($raw===false||strlen($raw)>8192) failure('request_too_large',413);
    try {
        $result=json_decode($raw,true,32,JSON_THROW_ON_ERROR);
        if (!is_array($result)||!str_starts_with(ltrim($raw),'{')) failure('invalid_json');
        return $result;
    } catch (\JsonException) {failure('invalid_json');}
}
function bearer(): ?string {
    $auth=$_SERVER['HTTP_AUTHORIZATION']??$_SERVER['REDIRECT_HTTP_AUTHORIZATION']??null;
    if ($auth!==null) {
        return preg_match('/\ABearer ([A-Za-z0-9_-]{1,128})\z/D',$auth,$match)?$match[1]:null;
    }
    $backup=$_SERVER['HTTP_X_PYTHAGORAS_TOKEN']??'';
    return preg_match('/\A[A-Za-z0-9_-]{1,128}\z/D',$backup)?$backup:null;
}
function sameOrigin(array $config): void {
    $origin=$_SERVER['HTTP_ORIGIN']??null;
    if ($origin===null) return;
    if (!empty($config['publicOrigin'])) {
        if ($origin!==$config['publicOrigin']) failure('origin_denied',403);
        return;
    }
    $host=$_SERVER['HTTP_HOST']??'';
    if (!in_array($origin,['https://'.$host,'http://'.$host],true)) failure('origin_denied',403);
}
function capabilities(Disk $disk): array {
    return ['schema'=>SCHEMA,'version'=>VERSION,'season'=>SEASON,'channels'=>CHANNELS,'challenges'=>CHALLENGES,
        'difficulties'=>array_keys(DIFFICULTIES),'actors'=>['human','agent'],'access'=>['visual','structured'],
        'storage'=>['type'=>'files','protection'=>$disk->protection],'php'=>PHP_VERSION,
        'limits'=>['regularRounds'=>12,'infinityRounds'=>256,'idleHours'=>72,'requestBytes'=>8192,'pageSize'=>100,
            'identities'=>256*OWNER_SLOTS,'publicationsPerIdentity'=>MAX_OWNER_ROWS,'sessionFiles'=>256*SESSION_SLOTS,'exportRows'=>256*OWNER_SLOTS*MAX_OWNER_ROWS],
        'modalitiesPlanned'=>['audio','multimodal'],'discovery'=>['openapi'=>'openapi.json','schemas'=>'schemas.json',
            'health'=>'capabilities.php','leaderboard'=>'leaderboard.php','top'=>'top.php','export'=>'export.php']];
}
function exportResponse(Ranking $ranking,Disk $disk,array $query): never {
    $format=stringQuery($query,'format','json');
    if (!in_array($format,['json','csv'],true)) failure('invalid_format');
    $slot=null;
    for ($i=0;$i<2;$i++) {
        $candidate=@fopen($disk->path.'/locks/export-'.$i.'.lock','c+b');
        if ($candidate&&flock($candidate,LOCK_EX|LOCK_NB)) {$slot=$candidate;break;}
        if ($candidate) fclose($candidate);
    }
    if (!$slot) failure('exports_busy',503);
    try {
        $time=nowIso();
        $stream=$ranking->prepareExport($query,$format,$time);
        header('Content-Type: '.($format==='csv'?'text/csv':'application/json').'; charset=utf-8');
        header('Content-Disposition: attachment; filename="pythagoras-leaderboard.'.$format.'"');
        header('X-Pythagoras-Schema: '.SCHEMA);
        header('X-Pythagoras-Exported-At: '.$time);
        fpassthru($stream);
        fclose($stream);
    } finally {fclose($slot);}
    exit;
}

function serve(string $route,array $config): never {
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    try {
        if (strlen($_SERVER['REQUEST_URI']??'')>2048) failure('url_too_long',414);
        sameOrigin($config);
        if (!empty($config['maintenance'])) failure('maintenance',503);
        $methods=match($route) {
            'sessions'=>['POST','DELETE'],'submit'=>['POST'],'publish'=>['POST','DELETE'],
            'identity','moderation'=>['DELETE'], default=>['GET']
        };
        if (!in_array($method,$methods,true)) {
            header('Allow: '.implode(', ',$methods)); failure('method_not_allowed',405);
        }
        $token=bearer();
        $disk=new Disk($config);
        if ($route==='capabilities') jsonResponse(capabilities($disk));
        $disk->rate($route,$token);
        $store=new Store($disk);
        switch ($route) {
            case 'sessions':
                if ($method==='POST') jsonResponse($store->create(jsonRequest()),201);
                jsonResponse($store->cancel($token));
            case 'progress': jsonResponse($store->progress($token));
            case 'next': jsonResponse($store->next($token));
            case 'submit': jsonResponse($store->submit($token,jsonRequest()));
            case 'publish':
                if ($method==='POST') jsonResponse($store->publish($token,jsonRequest()['consent']??null));
                $id=stringQuery($_GET,'id');
                if ($id!==''&&!preg_match('/\A[0-9a-f]{24}\z/D',$id)) failure('invalid_entry');
                jsonResponse($store->remove($token,$id!==''?$id:null));
            case 'identity': jsonResponse($store->erase($token));
            case 'top': case 'leaderboard':
                jsonResponse((new Ranking($store))->leaderboard($_GET,$route==='top'));
            case 'export': exportResponse(new Ranking($store),$disk,$_GET);
            case 'moderation':
                $admin=$config['adminToken']??null;
                if (!is_string($admin)||strlen($admin)<32||$token===null||!hash_equals($admin,$token)) failure('invalid_token',401);
                $id=stringQuery($_GET,'id');
                if (!preg_match('/\A[0-9a-f]{24}\z/D',$id)) failure('invalid_entry');
                jsonResponse($store->moderate($id));
        }
        failure('not_found',404);
    } catch (ApiFailure $e) {
        if ($e->status===429) header('Retry-After: 60');
        jsonResponse(['error'=>$e->getMessage()],$e->status);
    } catch (\Throwable $e) {
        error_log('Pythagoras: '.get_class($e).' '.$e->getMessage());
        jsonResponse(['error'=>'service_busy'],503);
    }
}
