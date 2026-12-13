<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
header('Content-Type: application/json');
header('Cache-Control: no-store');
function fail(int $code): never {http_response_code($code);echo '{}';exit;}
if($_SERVER['REQUEST_METHOD']!=='POST'||($_SERVER['CONTENT_TYPE']??'')!=='application/json'||($_SERVER['CONTENT_LENGTH']??0)>512)fail(400);
if(isset($_SERVER['HTTP_ORIGIN']) && parse_url($_SERVER['HTTP_ORIGIN'],PHP_URL_HOST)!==explode(':',$_SERVER['HTTP_HOST'])[0])fail(403);
if(preg_match('/bot|crawler|spider/i',$_SERVER['HTTP_USER_AGENT']??''))fail(403);
$x=json_decode(file_get_contents('php://input',false,null,0,513),true);
foreach(['id','tab'] as $k)if(!is_string($x[$k]??null)||!preg_match('/^[0-9-]{15,48}$/D',$x[$k]))fail(400);
$c=$x['channel']??null;
if(is_string($c)&&str_starts_with($c,'harmonia:'))$c='atlas:'.substr($c,9);
if(!is_string($c)||($c!==''&&!in_array($c,json_decode(file_get_contents(__DIR__.'/src/gaia/ids.json'),true),true)))fail(400);
$dir=sys_get_temp_dir().'/pythagoras-'.hash('sha256',__DIR__.getmyuid());
umask(0077);
if(!is_dir($dir)&&!@mkdir($dir,0700))fail(503);
if(is_link($dir)||fileowner($dir)!==getmyuid()||(fileperms($dir)&0077))fail(503);
$f=fopen($dir.'/live.json','c+');
if(!$f||!flock($f,LOCK_EX))fail(503);
$d=json_decode(stream_get_contents($f),true)?:['salt'=>bin2hex(random_bytes(20)),'rate'=>[],'tabs'=>[]];
$now=time();
foreach($d['rate'] as $k=>$r)if($now-$r[0]>=60)unset($d['rate'][$k]);
foreach($d['tabs'] as $k=>$r)if($now-$r[0]>=180)unset($d['tabs'][$k]);
function token(string $s):string{global $d;return substr(hash_hmac('sha256',$s,$d['salt']),0,24);}
$ip=token($_SERVER['REMOTE_ADDR']);$tab=token($x['tab']);$id=token($x['id']);
$d['rate'][$ip]??=[$now,0];
if(++$d['rate'][$ip][1]>90||$now-($d['tabs'][$tab][0]??0)<8||count($d['tabs'])>=12000)fail(429);
$d['tabs'][$tab]=[$now,$id,$c,($x['player']??false)===true];
rewind($f);ftruncate($f,0);fwrite($f,json_encode($d));fflush($f);fclose($f);
$seen=$players=$listeners=$channels=[];
foreach($d['tabs'] as [$time,$id,$channel,$playing]){
 $seen[$id]=1;if($playing)$players[$id]=1;
 if($channel!==''){$listeners[$id]=1;$channels[$channel][$id]=1;}
}
$counts=array_map('count',$channels);arsort($counts);
echo json_encode(['online'=>count($seen),'listeners'=>count($listeners),'players'=>count($players),'channels'=>(object)$counts]);
