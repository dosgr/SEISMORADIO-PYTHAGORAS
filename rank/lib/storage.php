<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;
if (!defined("PYTHAGORAS_ENTRY")) { http_response_code(404); exit; }

const GUARD="<?php http_response_code(404); exit; __halt_compiler();\n";
const OWNER_SLOTS=8;
const SESSION_SLOTS=32;
const MAX_OWNER_ROWS=16;
const SESSION_SECONDS=259200;
const CACHE_SLOTS=8;

final class ApiFailure extends \RuntimeException {
    public function __construct(string $message,public readonly int $status) {parent::__construct($message);}
}
function failure(string $name,int $status=400): never {throw new ApiFailure($name,$status);}
function serial(mixed $value): string {return json_encode($value,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);}
function secretToken(): string {return rtrim(strtr(base64_encode(random_bytes(32)),'+/','-_'),'=');}
function isToken(mixed $s): bool {return is_string($s)&&preg_match('/\A[A-Za-z0-9_-]{43}\z/D',$s)===1;}
function tokenHash(mixed $token): string {
    if (!isToken($token)) failure('invalid_token',401);
    return hash('sha256',$token);
}
function directory(string $path): void {
    clearstatcache(true,$path);
    if (is_link($path)) failure('storage_protection_failed',503);
    if (!is_dir($path) && !@mkdir($path,0700,true) && !is_dir($path)) failure('storage_unwritable',503);
    clearstatcache(true,$path);
    if (is_link($path) || !is_readable($path)||!is_writable($path)) failure('storage_unwritable',503);
    if (DIRECTORY_SEPARATOR==='/' && (fileperms($path)&0077)!==0) {
        if (!@chmod($path,0700)) failure('storage_protection_failed',503);
        clearstatcache(true,$path);
        if ((fileperms($path)&0077)!==0) failure('storage_protection_failed',503);
    }
}
function atOrInside(string $path,string $root): bool {
    return $path===$root || str_starts_with($path,rtrim($root,'/').'/');
}
function readJson(string $path): ?array {
    clearstatcache(true,$path);
    if (!is_file($path)) return null;
    $raw=@file_get_contents($path,false,null,0,8323073);
    if ($raw===false) {
        clearstatcache(true,$path);
        if (!is_file($path)) return null;
        failure('storage_read_failed',503);
    }
    if (strlen($raw)>=8323073) failure('storage_read_failed',503);
    if (str_ends_with($path,'.php')) {
        if (!str_starts_with($raw,GUARD)) failure('storage_read_failed',503);
        $raw=substr($raw,strlen(GUARD));
    }
    try {$result=json_decode($raw,true,64,JSON_THROW_ON_ERROR);}
    catch (\JsonException) {failure('storage_read_failed',503);}
    if (!is_array($result)) failure('storage_read_failed',503);
    return $result;
}
function replaceJson(string $path,array $value,bool $durable=true): void {
    $data=GUARD.serial($value);
    $temp=dirname($path).'/.pending-'.bin2hex(random_bytes(10)).'.php';
    $stream=@fopen($temp,'xb');
    if (!$stream) failure('storage_write_failed',503);
    try {
        $length=strlen($data);
        for ($offset=0;$offset<$length;) {
            $written=@fwrite($stream,substr($data,$offset));
            if (!$written) failure('storage_write_failed',503);
            $offset+=$written;
        }
        if (!@fflush($stream) || ($durable&&!@fsync($stream))) failure('storage_write_failed',503);
        fclose($stream);
        $stream=null;
        if (!@rename($temp,$path)) failure('storage_write_failed',503);
        clearstatcache(true,$path);
    } finally {
        if (is_resource($stream)) fclose($stream);
        if (is_file($temp)) @unlink($temp);
    }
}
function withFileLock(string $filename,int $mode,callable $work): mixed {
    $stream=@fopen($filename,'c+b');
    if (!$stream) failure('storage_unwritable',503);
    $deadline=microtime(true)+2.5;
    try {
        do {
            if (@flock($stream,$mode|LOCK_NB)) return $work();
            usleep(12000);
        } while (microtime(true)<$deadline);
        failure('service_busy',503);
    } finally {
        fclose($stream);
    }
}

final class Disk {
    public readonly string $path;
    public readonly string $protection;

    public function __construct(array $config) {
        umask(0077);
        $document=realpath($_SERVER['DOCUMENT_ROOT']??'');
        $app=realpath(dirname(__DIR__,2));
        if (!$document || !$app || !atOrInside($app,$document)) failure('document_root_unknown',503);
        $publicRoot=$document;
        // An addon domain may itself sit inside the primary public_html.
        for ($dir=$document;$dir!==dirname($dir);$dir=dirname($dir)) {
            if (in_array(strtolower(basename($dir)),['public_html','httpdocs','htdocs'],true)) $publicRoot=$dir;
        }
        $testInside=!empty($config['allowProtectedWebroot']);
        $label='.pythagoras-v101-'.substr(hash('sha256',$app),0,24);
        $preferred=$config['privatePath']??(dirname($publicRoot).'/'.$label);
        if (!is_string($preferred)||!str_starts_with($preferred,'/')||preg_match('~(?:^|/)\.\.?(/|$)~',$preferred))
            failure('storage_path_invalid',503);

        try {
            $parent=realpath(dirname($preferred));
            if (!$parent || atOrInside($parent,$publicRoot) || atOrInside($parent,$document) || atOrInside($parent,$app))
                failure('storage_protection_failed',503);
            $path=rtrim($parent,'/').'/'.basename($preferred);
            if (is_link($path)) failure('storage_protection_failed',503);
            $actual=realpath($path);
            if ($actual && ($actual!==$path||atOrInside($actual,$publicRoot))) failure('storage_protection_failed',503);
            directory($path);
            $this->protection='outside-document-root';
        } catch (ApiFailure $error) {
            if (!$testInside || !empty($config['privatePath'])) throw $error;
            $path=dirname(__DIR__).'/private-store';
            $this->verifyProtected($config,$path);
            $this->protection='http-denial-verified';
        }
        $this->path=$path;
        foreach (['locks','owners','sessions','rate','cache'] as $name) directory($path.'/'.$name);
        if (readJson($this->path.'/ready.php')===null) $this->lock('initialize',LOCK_EX,function() {
            if (readJson($this->path.'/ready.php')!==null) return;
            $probe=$this->path.'/initialization-test.php';
            replaceJson($probe,['proof'=>'write-read-rename']);
            if ((readJson($probe)['proof']??null)!=='write-read-rename') failure('storage_write_failed',503);
            @unlink($probe);
            replaceJson($this->path.'/ready.php',['format'=>1,'created'=>time()]);
        });
    }

    private function verifyProtected(array $config,string $path): void {
        $origin=$config['publicOrigin']??null;
        $uri=dirname($_SERVER['SCRIPT_NAME']??'');
        if (!is_string($origin)||!preg_match('~\Ahttps://[A-Za-z0-9.\-]+(?::[0-9]{1,5})?\z~D',$origin)||
            !preg_match('~\A(?:/[A-Za-z0-9._%\-]+)*\z~D',$uri)||!function_exists('stream_context_create')||
            !in_array('https',stream_get_wrappers(),true))
            failure('storage_probe_unavailable',503);
        if (is_link($path)||!is_file($path.'/.htaccess')||!is_file($path.'/probe.txt'))
            failure('storage_protection_failed',503);
        directory($path);
        withFileLock($path.'/probe.lock',LOCK_EX,static function()use($path,$origin,$uri) {
            $key=hash('sha256',$origin.$uri);
            $stamp=readJson($path.'/proof.php');
            if ($stamp && $stamp['key']===$key && $stamp['validUntil']>=time()) return;
            $context=stream_context_create(['http'=>['follow_location'=>0,'ignore_errors'=>true,'timeout'=>2,'header'=>"Cache-Control: no-cache\r\n"]]);
            $public=$origin.$uri.'/public-check.txt?probe='.bin2hex(random_bytes(8));
            $sentinel=@file_get_contents($public,false,$context,0,128);
            if (trim((string)$sentinel)!=='PYTHAGORAS_PUBLIC_CHECK_V1') failure('storage_probe_unavailable',503);
            $private=$origin.$uri.'/private-store/probe.txt?probe='.bin2hex(random_bytes(8));
            $response=@file_get_contents($private,false,$context,0,128);
            $header=$http_response_header[0]??'';
            if (!preg_match('/\AHTTP\/\S+ (403|404)\b/',$header)||str_contains((string)$response,'PYTHAGORAS_PRIVATE_PROBE_V1'))
                failure('storage_protection_failed',503);
            replaceJson($path.'/proof.php',['key'=>$key,'validUntil'=>time()+300]);
        });
    }

    public function lock(string $name,int $mode,callable $work): mixed {
        return withFileLock($this->path.'/locks/'.$name.'.lock',$mode,$work);
    }
    public function bucket(string $type,string $key,bool $create=false): string {
        if (!preg_match('/\A[0-9a-f]{64}\z/D',$key)) failure('invalid_token',401);
        $path=$this->path.'/'.$type.'/'.substr($key,0,2);
        if ($create) directory($path);
        return $path;
    }
    public function item(string $type,string $key,bool $create=false): string {
        return $this->bucket($type,$key,$create).'/'.$key.'.php';
    }
    public function bump(): void {
        replaceJson($this->path.'/generation.php',['id'=>bin2hex(random_bytes(12))]);
    }
    public function generation(): string {
        return readJson($this->path.'/generation.php')['id']??'initial';
    }
    public function rate(string $route,?string $token): void {
        $remote=$_SERVER['REMOTE_ADDR']??'unknown';
        $fingerprint=hash('sha256',$remote);
        $category=$route==='export'?'export':($route==='sessions'&&($_SERVER['REQUEST_METHOD']??'')==='POST'?'create':'other');
        $limits=['export'=>8,'create'=>24,'other'=>220];
        $now=intdiv(time(),60);
        $entries=[[$fingerprint,['all'=>260,$category=>$limits[$category]]]];
        if (isToken($token)) $entries[]=[hash('sha256',$token),['session'=>160]];
        foreach ($entries as [$hash,$rules]) {
            $slot=substr($hash,0,2);
            $this->lock('rate-'.$slot,LOCK_EX,function()use($slot,$now,$hash,$rules) {
                $file=$this->path.'/rate/'.$slot.'.php';
                $state=readJson($file)??[];
                if (($state['minute']??null)!==$now) $state=['minute'=>$now,'items'=>[]];
                foreach ($rules as $key=>$limit) {
                    $id=substr($hash,0,32).':'.$key;
                    if (!isset($state['items'][$id]) && count($state['items'])>=128) failure('rate_limited',429);
                    $used=($state['items'][$id]??0)+1;
                    if ($used>$limit) failure('rate_limited',429);
                    $state['items'][$id]=$used;
                }
                replaceJson($file,$state,false);
            });
        }
    }
}
