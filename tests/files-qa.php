<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;

if (PHP_SAPI!=='cli') {http_response_code(404); exit;}
define('PYTHAGORAS_ENTRY',true);
require __DIR__.'/../rank/lib/storage.php';
require __DIR__.'/../rank/lib/game.php';
require __DIR__.'/../rank/lib/store.php';
require __DIR__.'/../rank/lib/ranking.php';

function check(bool $truth,string $message): void {
    if (!$truth) throw new \RuntimeException($message);
}
if (!isset($argv[1])||!is_dir($argv[1])) throw new \RuntimeException('Provide a fresh, writable parent directory.');
$start=hrtime(true);
$sandbox=rtrim(realpath($argv[1]),'/').'/suite-'.bin2hex(random_bytes(6));
directory($sandbox);
directory($sandbox.'/public_html');
$_SERVER['DOCUMENT_ROOT']=dirname(__DIR__);
$disk=new Disk(['privatePath'=>$sandbox.'/data']);
$base=$disk->path;
check(!atOrInside($base,dirname(__DIR__)),'storage must be outside the application');
check((fileperms($base)&0777)===0700,'unexpected directory mode');

$durable=$base.'/transaction.php';
replaceJson($durable,['good'=>1]);
$partial=$base.'/.pending-fault-injection.php';
file_put_contents($partial,GUARD.'{"good":');
check(readJson($durable)===['good'=>1],'partial file changed committed read');
$conflict=$base.'/conflict.php';
mkdir($conflict,0700);
try {replaceJson($conflict,['later'=>1]); throw new \RuntimeException('rename failure missed');}
catch (ApiFailure $e) {check($e->getMessage()==='storage_write_failed','unexpected rename error');}
check(is_dir($conflict)&&readJson($durable)===['good'=>1],'failure altered prior data');
rmdir($conflict);
replaceJson($conflict,['later'=>1]);
check(readJson($conflict)===['later'=>1],'retry did not complete');
check(count(glob($base.'/.pending-*.php'))===1,'failed write leaked a staging file');
unlink($partial);

check(decimalDivide('9007199254740993',8)==='1125899906842624','decimal length lost precision');
check(decimalPlusOne(str_repeat('9',255))==='1'.str_repeat('0',255),'carry failure');
$store=new Store($disk);$ranking=new Ranking($store);
$levels=['1','1000001','9007199254740993','1'.str_repeat('0',255)];
$scoreCount=0;
foreach (CHANNELS as $channel) foreach ($levels as $level) {
    $s=configuration(['channel'=>$channel,'difficulty'=>'infinity','level'=>$level])+['turn'=>0,'level'=>$level,'segment'=>'0'];
    [$p]=makeChallenge($s);
    $front=['start'=>[$p['initial'],-1,[]]];
    foreach ($p['rows'] as $row) {
        $next=[];
        foreach ($front as [$values,$last,$steps]) foreach ($row as $move) {
            if ($move['gate']!==null&&$move['gate']!==$last) continue;
            $valuesNext=routeMove($values,$move,$p['registers'],$p['modulus']);
            $next[implode(',',$valuesNext).':'.$move['id']]=[$valuesNext,$move['id'],[...$steps,$move['id']]];
        }
        $front=$next;
    }
    $answer=null;
    foreach ($front as [$values,$last,$steps]) if ($values===$p['target']) {$answer=$steps;break;}
    check($answer!==null&&grade($p,$answer),'Infinity materialized an unreachable target');
    $scoreCount++;
}

$afterFixture=hrtime(true);
// Synthetic public projections for I/O and ranking load only. API QA creates verified results separately.
$owners=1800; $perOwner=12; $synthetic=$owners*$perOwner;
for ($i=0;$i<$owners;$i++) {
    $owner=sprintf('%02x',$i%256).substr(hash('sha256',(string)$i),2);
    $rows=[];
    for ($j=0;$j<$perOwner;$j++) {
        $rank=$i*$perOwner+$j;
        $role=$i%2?'human':'agent';
        $id=substr(hash('sha256',(string)$rank),0,24);
        $rows[hash('sha256','fixture-'.$j)]=['id'=>$id,'actor'=>$role,'access'=>$role==='human'?'visual':'structured',
            'channel'=>CHANNELS[$j%5],'challenge'=>$j%3?'copy':'infinity','difficulty'=>'normal','startLevel'=>'1',
            'name'=>($role==='human'?'Δοκιμή ':'Agent ').$i,'defaultName'=>false,'score'=>$rank,
            'solved'=>120,'attempts'=>128,'accuracy'=>0.9375,'level'=>$level,'maxLevel'=>$level,'maxSegmentsSolved'=>'120',
            'achievedAt'=>'2026-12-06T15:00:00Z','agent'=>null,'schema'=>SCHEMA,'season'=>SEASON,'version'=>VERSION,
            'identityStatus'=>'self-declared','verified'=>'server-checked','scoreVersion'=>SCORE_VERSION];
    }
    replaceJson($disk->item('owners',$owner,true),['created'=>time(),'rows'=>$rows],false);
}
$disk->bump();
$elapsedFixture=round((hrtime(true)-$afterFixture)/1e6,1);
$timer=hrtime(true);
$top=$ranking->leaderboard([],true);
$cold=round((hrtime(true)-$timer)/1e6,2);
check($top['counts']===['results'=>$synthetic,'players'=>$owners,'humans'=>900,'agents'=>900],'bad counts');
check(array_column($top['rows'],'score')===range($synthetic-1,$synthetic-10),'Top 10 wrong');
$timer=hrtime(true);
$page=$ranking->leaderboard(['page'=>'71'],false);
$warm=round((hrtime(true)-$timer)/1e6,2);
check($page['rows'][0]['rank']===1751,'wrong page offset');
check($page['rows'][0]['score']===$synthetic-1751,'page not sorted');
$search=$ranking->leaderboard(['actor'=>'human','q'=>'ΔΟΚΙΜΉ 3','sort'=>'level'],false);
check($search['counts']['results']>0,'UTF-8 search failed');
$queryKey=hash('sha256',serial([$disk->generation(),parseFilters([])]));
$cache=$base.'/cache/'.(hexdec(substr($queryKey,0,2))%CACHE_SLOTS).'.php';
if (is_file($cache)) file_put_contents($cache,GUARD.'{');
check($ranking->leaderboard([],true)['rows']===$top['rows'],'corrupt cache could not rebuild');
check(readJson($cache)['key']===$queryKey,'cache did not persist rebuilt index');
$timer=hrtime(true);
$export=$ranking->prepareExport([],'json',nowIso());
$length=fstat($export)['size'];
$productionPeak=memory_get_peak_usage(true);
$json=json_decode(stream_get_contents($export),true,64,JSON_THROW_ON_ERROR);
check($json['count']===$synthetic&&count($json['rows'])===$synthetic,'export missing results');
check($json['rows'][0]['score']===$synthetic-1&&$json['rows'][$synthetic-1]['score']===0,'export sorting wrong');
unset($json);
fclose($export);
$exportMs=round((hrtime(true)-$timer)/1e6,2);
$used=0;
foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($base,\FilesystemIterator::SKIP_DOTS)) as $file)
    if ($file->isFile()) $used+=$file->getSize();
$cpu=getrusage();
$seconds=static fn(string $name): float=>$cpu["ru_{$name}.tv_sec"]+$cpu["ru_{$name}.tv_usec"]/1e6;
echo serial([
    'status'=>'pass','php'=>PHP_VERSION,'scoreCorpusInfinityCases'=>$scoreCount,'syntheticOwners'=>$owners,'syntheticRows'=>$synthetic,
    'coldTop10ms'=>$cold,'warmPage71ms'=>$warm,'fullJsonExportAndValidationMs'=>$exportMs,'fullJsonBytes'=>$length,
    'fixtureBuildMs'=>$elapsedFixture,'cpuUserSeconds'=>$seconds('utime'),'cpuSystemSeconds'=>$seconds('stime'),
    'serviceWorkPeakPhpBytes'=>$productionPeak,'fixtureVerificationPeakPhpBytes'=>memory_get_peak_usage(true),'dataBytes'=>$used,'elapsedSeconds'=>round((hrtime(true)-$start)/1e9,3),
    'checks'=>['OS private path and permissions','interrupted staging writes','failed rename preserves original','retry after failure',
        'UTF-8 name filters','Top 10 and deep page','invalid cache rebuild','full export and order','Infinity through 256 decimal digits']
])."\n";
