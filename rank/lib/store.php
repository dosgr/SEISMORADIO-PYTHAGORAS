<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;
if (!defined("PYTHAGORAS_ENTRY")) { http_response_code(404); exit; }

function textField(mixed $value,int $max): string {
    if ($value===null) return '';
    if (!is_string($value)||strlen($value)>$max*4+32) failure('invalid_text');
    $label=trim($value);
    if (!preg_match('//u',$label)||preg_match('/[\p{Cc}\p{Cf}]/u',$label)||preg_match_all('/./us',$label)>$max) failure('invalid_text');
    return $label;
}

function agentInfo(mixed $meta): ?array {
    if ($meta===null) return null;
    if (!is_array($meta)||($meta&&array_is_list($meta))) failure('invalid_agent_details');
    $safe=[];
    foreach (['model','modelVersion','agentVersion','agentType'] as $key) $safe[$key]=textField($meta[$key]??null,64);
    $project=textField($meta['project']??null,200);
    if ($project!=='') {
        $url=parse_url($project);
        if (!is_array($url)||strtolower($url['scheme']??'')!=='https'||empty($url['host'])||isset($url['user'])||isset($url['pass'])||
            filter_var($project,FILTER_VALIDATE_URL)===false) failure('invalid_project_url');
        $safe['project']=$project;
    }
    return $safe+['selfDeclared'=>true];
}

function configuration(array $input): array {
    $actor=$input['actor']??'agent';
    $access=$input['access']??($actor==='human'?'visual':'structured');
    $channel=$input['channel']??'ambient';
    $kind=$input['challenge']??'mixed';
    $difficulty=$input['difficulty']??'normal';
    $locale=$input['locale']??'en';
    $level=$input['level']??'1';
    if (!in_array($actor,['human','agent'],true)||!in_array($access,['visual','structured'],true)||($actor==='human'&&$access!=='visual')||
        !in_array($channel,CHANNELS,true)||!in_array($kind,CHALLENGES,true)||!is_string($difficulty)||!isset(DIFFICULTIES[$difficulty])||
        !in_array($locale,['el','en'],true)) failure('invalid_configuration');
    if (!levelValid($level)) failure('invalid_level');
    $label=textField($input['name']??null,48);
    $infinity=$kind==='infinity'||$difficulty==='infinity';
    return ['actor'=>$actor,'access'=>$access,'channel'=>$channel,'challenge'=>$infinity?'infinity':$kind,
        'difficulty'=>$infinity?'infinity':$difficulty,'startLevel'=>$infinity?$level:'1',
        'name'=>$label!==''?$label:($actor==='agent'?'AI Agent':($locale==='el'?'Επισκέπτης':'Guest')),
        'defaultName'=>$label==='','details'=>$actor==='agent'?agentInfo($input['agent']??null):null];
}

function publicProgress(array $s): array {
    return array_intersect_key($s,array_flip(['actor','access','channel','challenge','difficulty','score','solved','level','maxLevel','segment','maxSegmentsSolved','startLevel']))+
        ['attempts'=>$s['turn'],'finished'=>$s['turn']>=$s['limit'],'version'=>VERSION,'season'=>SEASON];
}
function cohort(array $s): string {
    return hash('sha256',implode('/',[SEASON,$s['actor'],$s['access'],$s['channel'],$s['challenge'],$s['difficulty'],$s['startLevel']]));
}
function nowIso(): string {return gmdate('Y-m-d\TH:i:s\Z');}

final class Store {
    public function __construct(public readonly Disk $disk) {}

    private function activeOwner(string $owner): array {
        $data=readJson($this->disk->item('owners',$owner));
        if (!$data) failure('identity_not_found',404);
        return $data;
    }

    private function touch(string $owner,array &$account): void {
        if (($account['seen']??$account['created'])<time()-86400) {
            $account['seen']=time();replaceJson($this->disk->item('owners',$owner),$account);
        }
    }

    private function eachFile(string $folder,string $pattern): \Generator {
        if (!is_dir($folder)) return;
        foreach (new \FilesystemIterator($folder,\FilesystemIterator::SKIP_DOTS) as $entry) {
            if (!$entry->isLink()&&$entry->isFile()&&preg_match($pattern,$entry->getFilename())) yield $entry->getPathname();
        }
    }

    private function cleanTemps(string $folder): void {
        foreach ($this->eachFile($folder,'/\A\.pending-[0-9a-f]{20}\.php\z/D') as $temporary) {
            $modified=@filemtime($temporary);
            if ($modified!==false&&$modified<time()-86400) @unlink($temporary);
        }
    }

    public function create(array $input): array {
        $setting=configuration($input);
        $identity=$input['identity']??null;
        $owner=isToken($identity)?hash('sha256',$identity):null;
        if (!$owner||!readJson($this->disk->item('owners',$owner))) {
            for ($n=0;$n<24;$n++) {
                $identity=secretToken();
                $owner=hash('sha256',$identity);
                $part=substr($owner,0,2);
                $success=$this->disk->lock('owner-'.$part,LOCK_EX,function()use($owner) {
                    $folder=$this->disk->bucket('owners',$owner,true);
                    $this->cleanTemps($folder);
                    $num=0;
                    foreach ($this->eachFile($folder,'/\A[0-9a-f]{64}\.php\z/D') as $path) {
                        $existing=readJson($path);
                        if ($existing && !$existing['rows'] && ($existing['seen']??$existing['created'])<time()-30*86400 && @unlink($path)) continue;
                        $num++;
                    }
                    if ($num>=OWNER_SLOTS) return false;
                    replaceJson($this->disk->item('owners',$owner),['created'=>time(),'rows'=>[]]);
                    return true;
                });
                if ($success) break;
            }
            if (!$success) failure('capacity',503);
        }
        for ($n=0;$n<16;$n++) {
            $secret=secretToken(); $hash=hash('sha256',$secret);
            $result=$this->disk->lock('session-'.substr($hash,0,2),LOCK_EX,function()use($hash,$owner,$setting) {
                $folder=$this->disk->bucket('sessions',$hash,true);
                $this->cleanTemps($folder);
                $num=0;
                foreach ($this->eachFile($folder,'/\A[0-9a-f]{64}\.php\z/D') as $path) {
                    // Renames and cleanup use the same shard lock, including idle-time extensions.
                    $old=readJson($path);
                    if ($old && ($old['updated']??0)<time()-SESSION_SECONDS && @unlink($path)) continue;
                    $num++;
                }
                if ($num>=SESSION_SLOTS) return null;
                return $this->disk->lock('owner-'.substr($owner,0,2),LOCK_EX,function()use($owner,$setting,$hash) {
                    $account=$this->activeOwner($owner);
                    $this->touch($owner,$account);
                    $state=$setting+['owner'=>$owner,'nonce'=>bin2hex(random_bytes(12)),'updated'=>time(),
                        'turn'=>0,'solved'=>0,'score'=>0,'level'=>$setting['startLevel'],'maxLevel'=>'0','segment'=>'0',
                        'maxSegmentsSolved'=>'0','issued'=>false,'limit'=>$setting['challenge']==='infinity'?256:12];
                    replaceJson($this->disk->item('sessions',$hash),$state);
                    return publicProgress($state);
                });
            });
            if ($result!==null) return ['token'=>$secret,'identity'=>$identity,'progress'=>$result];
        }
        failure('capacity',503);
    }

    private function withSession(?string $token,callable $work): mixed {
        $hash=tokenHash($token);
        return $this->disk->lock('session-'.substr($hash,0,2),LOCK_EX,function()use($hash,$work) {
            $file=$this->disk->item('sessions',$hash);
            $s=readJson($file);
            if (!$s||$s['updated']<time()-SESSION_SECONDS) failure('session_expired',404);
            $owner=$s['owner'];
            return $this->disk->lock('owner-'.substr($owner,0,2),LOCK_EX,function()use($owner,$s,$file,$work) {
                $account=readJson($this->disk->item('owners',$owner));
                if (!$account) failure('session_expired',404);
                $this->touch($owner,$account);
                return $work($s,$file,$account);
            });
        });
    }

    public function progress(?string $token): array {
        return $this->withSession($token,static fn($s)=>publicProgress($s));
    }
    private function issueId(array $s): string {return $s['nonce'].':'.$s['turn'];}
    public function next(?string $token): array {
        return $this->withSession($token,function($s,$file) {
            $progress=publicProgress($s);
            if ($progress['finished']) return ['finished'=>true,'progress'=>$progress];
            [$puzzle,$score,$digests]=makeChallenge($s);
            if (!$s['issued'] || $s['updated']<time()-60) {
                $s['issued']=true; $s['updated']=time();replaceJson($file,$s);
            }
            $data=['id'=>$this->issueId($s),'puzzle'=>visiblePuzzle($puzzle,$s['access']),
                'provenance'=>['season'=>SEASON,'source'=>'historical-miniSEED','digests'=>$digests,'scoreVersion'=>SCORE_VERSION],
                'progress'=>$progress];
            if ($s['access']==='structured') $data['score']=array_intersect_key($score,array_flip(['lead','tonic','meter','events']));
            return $data;
        });
    }

    public function submit(?string $token,array $input): array {
        $id=$input['id']??null;
        $answer=$input['answer']??null;
        if (!is_string($id)||strlen($id)>36||!is_array($answer)||!array_is_list($answer)||count($answer)>32) failure('invalid_answer');
        foreach ($answer as $n) if (!is_int($n)||$n<0||$n>11) failure('invalid_answer');
        return $this->withSession($token,function($s,$file)use($id,$answer) {
            if (!$s['issued']||$s['turn']>=$s['limit']||!hash_equals($this->issueId($s),$id)) failure('stale_challenge',409);
            [$puzzle]=makeChallenge($s);
            $ok=grade($puzzle,$answer);
            if ($ok) {
                $s['solved']++;
                $s['score']+=$puzzle['kind']==='infinity' ? 8+count($puzzle['rows'])+$puzzle['width'] : 5+tierOf($s['difficulty'],$s['turn'])*2;
                if ($puzzle['kind']==='infinity') {
                    $s['maxLevel']=$s['level'];
                    $part=decimalPlusOne($s['segment']);
                    $s['maxSegmentsSolved']=$part;
                    if (decimalCompare($part,$puzzle['segments'])>=0) {
                        $next=decimalPlusOne($s['level']);
                        if (levelValid($next)) {$s['level']=$next; $s['segment']='0';}
                        else $s['limit']=$s['turn']+1;
                    } else $s['segment']=$part;
                } else $s['maxLevel']=(string)$s['solved'];
            }
            $s['turn']++;
            $s['issued']=false;
            $s['updated']=time();
            replaceJson($file,$s);
            return ['ok'=>$ok,'progress'=>publicProgress($s)];
        });
    }

    public function publish(?string $token,mixed $consent): array {
        if ($consent!==true) failure('consent_required');
        return $this->withSession($token,function($s,$file,$account) {
            if (!$s['solved']) failure('no_verified_result');
            $cohort=cohort($s);
            $prior=$account['rows'][$cohort]??null;
            if ($prior && ($prior['score']>$s['score'] ||
                ($prior['score']===$s['score'] && decimalCompare($prior['maxLevel'],$s['maxLevel'])>=0))) return ['row'=>$prior];
            if (!$prior&&count($account['rows'])>=MAX_OWNER_ROWS) failure('publication_capacity',409);
            $row=publicProgress($s)+['id'=>$prior['id']??bin2hex(random_bytes(12)),'name'=>$s['name'],'defaultName'=>$s['defaultName'],
                'agent'=>$s['details'],'accuracy'=>$s['solved']/$s['turn'],'achievedAt'=>nowIso(),'verified'=>'server-checked',
                'identityStatus'=>'self-declared','scoreVersion'=>SCORE_VERSION,'schema'=>SCHEMA];
            $account['rows'][$cohort]=$row;
            $this->writePublic($s['owner'],$account);
            return ['row'=>$row];
        });
    }

    private function writePublic(string $owner,array $account): void {
        $this->disk->lock('ranking',LOCK_EX,function()use($owner,$account) {
            // Invalidate derived caches before the authoritative record is atomically replaced.
            $this->disk->bump();
            replaceJson($this->disk->item('owners',$owner),$account);
        });
    }

    public function remove(?string $token,?string $entry): array {
        return $this->withSession($token,function($s,$file,$account)use($entry) {
            foreach ($account['rows'] as $key=>$row) {
                if ($entry!==null ? $row['id']===$entry : $key===cohort($s)) {
                    unset($account['rows'][$key]);
                    $this->writePublic($s['owner'],$account);
                    return ['removed'=>1];
                }
            }
            return ['removed'=>0];
        });
    }

    public function erase(?string $token): array {
        $owner=tokenHash($token);
        return $this->disk->lock('owner-'.substr($owner,0,2),LOCK_EX,function()use($owner) {
            $account=$this->activeOwner($owner);
            return $this->disk->lock('ranking',LOCK_EX,function()use($owner,$account) {
                $this->disk->bump();
                if (!@unlink($this->disk->item('owners',$owner))) failure('storage_write_failed',503);
                // Sessions cease to authorize immediately. Their bounded shard files expire normally.
                return ['removed'=>count($account['rows'])];
            });
        });
    }

    public function cancel(?string $token): array {
        return $this->withSession($token,static function($s,$path) {
            if (!@unlink($path)) failure('storage_write_failed',503);
            return ['cancelled'=>true];
        });
    }

    public function moderate(string $entry): array {
        $owner=null;
        foreach ($this->owners() as $key=>$account) {
            foreach ($account['rows'] as $row) {
                if ($row['id']===$entry) {$owner=$key;break 2;}
            }
        }
        if ($owner===null) return ['removed'=>0];
        return $this->disk->lock('owner-'.substr($owner,0,2),LOCK_EX,function()use($owner,$entry) {
            $a=readJson($this->disk->item('owners',$owner));
            foreach ($a['rows']??[] as $key=>$row) if ($row['id']===$entry) {
                unset($a['rows'][$key]);$this->writePublic($owner,$a);return ['removed'=>1];
            }
            return ['removed'=>0];
        });
    }

    public function owners(): \Generator {
        for ($i=0;$i<256;$i++) {
            $directory=$this->disk->path.'/owners/'.sprintf('%02x',$i);
            foreach ($this->eachFile($directory,'/\A[0-9a-f]{64}\.php\z/D') as $path) {
                $a=readJson($path);
                if ($a) yield basename($path,'.php')=>$a;
            }
        }
    }
}
