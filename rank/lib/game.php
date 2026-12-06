<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;
if (!defined("PYTHAGORAS_ENTRY")) { http_response_code(404); exit; }

const CHANNELS=['ambient','symphony','space','traditional','bouzouki'];
const CHALLENGES=['mixed','copy','complete','melody','infinity'];
const DIFFICULTIES=['relax'=>0,'easy'=>1,'normal'=>2,'hard'=>3,'expert'=>4,'master'=>5,'adaptive'=>2,'infinity'=>5];
const VERSION='1.0.1';
const SCORE_VERSION='section-score-2.0.2';
const SEASON='archive-2026-12-07-v101';
const SCHEMA='pythagoras-leaderboard-v1';

function decimalCompare(string $a,string $b): int {
    return strlen($a)<=>strlen($b) ?: strcmp($a,$b);
}

function decimalPlusOne(string $v): string {
    for ($i=strlen($v)-1; $i>=0 && $v[$i]==='9'; $i--) $v[$i]='0';
    if ($i<0) return '1'.$v;
    $v[$i]=chr(ord($v[$i])+1);
    return $v;
}

function decimalDivide(string $v,int $divisor): string {
    $out=''; $carry=0;
    for ($i=0,$len=strlen($v); $i<$len; $i++) {
        $current=$carry*10+(int)$v[$i];
        $out.=intdiv($current,$divisor);
        $carry=$current%$divisor;
    }
    return ltrim($out,'0') ?: '0';
}

function levelValid(mixed $v): bool {
    return is_string($v) && preg_match('/\A[1-9][0-9]{0,255}\z/D',$v)===1;
}

function pitch(int $n): int {return ($n%12+12)%12;}

function tierOf(string $difficulty,int $round): int {
    return $difficulty==='adaptive' ? min(5,1+intdiv($round,3)) : DIFFICULTIES[$difficulty];
}

function randomStream(string $seed): \Closure {
    $counter=0;
    return static function(int $limit) use ($seed,&$counter): int {
        return hexdec(substr(hash('sha256',$seed.':'.$counter++),0,8))%$limit;
    };
}

function geometryPuzzle(array $score,string $kind,int $tier,string $channel,\Closure $random): array {
    $notes=array_values(array_filter($score['events'],static fn($n)=>$n['instrument']===$score['leadInstrument']));
    if (!$notes) $notes=$score['events'];
    $length=min(count($notes),3+$tier);
    $slice=array_slice($notes,$random(max(1,count($notes)-$length+1)),$length);
    if ($kind!=='melody') {
        $distinct=[];
        foreach ([...$slice,...$notes,...$score['events']] as $note) {
            $p=pitch($note['pitch']);
            if (!isset($distinct[$p])) $distinct[$p]=$note;
            if (count($distinct)>=3+$tier) break;
        }
        $slice=array_values($distinct);
    }
    if (!$slice || ($kind!=='melody' && count($slice)<2)) failure('challenge_unavailable',503);
    $points=array_map(static fn($n)=>pitch($n['pitch']),$slice);
    $times=array_column($slice,'time');
    if ($kind!=='melody') sort($times,SORT_NUMERIC);
    if ($kind==='complete') sort($points,SORT_NUMERIC);
    $curve=match($channel){'ambient'=>'arc','traditional'=>'meander',default=>'straight'};
    $puzzle=['kind'=>$kind,'tier'=>$tier,'points'=>$points,'times'=>$times,'curve'=>$curve,'ordered'=>$kind==='melody'||$tier>=2];
    if ($kind!=='complete') return $puzzle;

    $edges=[];
    for ($i=1;$i<count($points);$i++) $edges[]=[$points[$i-1],$points[$i]];
    if (count($points)>=3) $edges[]=[$points[array_key_last($points)],$points[0]];
    $indices=array_keys($edges);
    for ($i=count($indices)-1;$i>0;$i--) {
        $j=$random($i+1);
        [$indices[$i],$indices[$j]]=[$indices[$j],$indices[$i]];
    }
    $holes=array_slice($indices,0,min((count($edges)-1)?:1,1+intdiv($tier,2)));
    $visible=[];$missing=[];
    foreach ($edges as $i=>$edge) {
        if (in_array($i,$holes,true)) $missing[]=$edge;
        else $visible[]=$edge;
    }
    return $puzzle+['visible'=>$visible,'missing'=>$missing];
}

function routeMove(array $values,array $move,int $registers,int $modulus): array {
    [$a,$b]=$values;
    $k=$move['k'];
    if ($registers===1 || $move['op']===0) return [($a+$k)%$modulus,$b];
    if ($move['op']===1) return [$b,($a+$k)%$modulus];
    return [($a+$b+$k)%$modulus,($b+$move['x'])%$modulus];
}

function routePuzzle(array $score,string $level,string $segment,\Closure $random): array {
    // All layout thresholds saturate at 36 bits. No GMP, BCMath or floating-point level arithmetic.
    $bits=decimalCompare($level,'34359738368')>=0 ? 36 : strlen(decbin((int)$level));
    $segments=decimalPlusOne(decimalDivide($level,8));
    $registers=$bits>=12 ? 2 : 1;
    $modulus=$bits>=24 ? 17 : ($bits>=8 ? 13 : 7);
    $width=min(7,2+intdiv($bits,4));
    $tune=$score['lead'] ?: [$score['tonic']];
    $initial=[$score['tonic']%$modulus,0];
    $target=$initial; $prior=-1; $rows=[];
    for ($i=0;$i<min(22,4+intdiv($bits,2));$i++) {
        $row=[]; $choices=[];
        for ($j=0;$j<$width;$j++) {
            $x=$tune[($i+$j)%count($tune)];
            $k=1+(pitch($tune[($i+$j+1)%count($tune)]-$x)+$random(7))%($modulus-1);
            $op=$registers===2?$random(3):0;
            $gate=$i>0 && $width>2 && $random(3)===0 ? ($j+$random($width))%$width : null;
            $row[]=['x'=>$x,'k'=>$k,'op'=>$op,'id'=>$j,'gate'=>$gate];
            if ($gate===null || $gate===$prior) $choices[]=$j;
        }
        if (!$choices) {$row[0]['gate']=null; $choices=[0];}
        $prior=$choices[$random(count($choices))];
        $target=routeMove($target,$row[$prior],$registers,$modulus);
        $rows[]=$row;
    }
    return ['kind'=>'infinity','level'=>$level,'segment'=>$segment,'segments'=>$segments,'rows'=>$rows,'width'=>$width,
        'registers'=>$registers,'modulus'=>$modulus,'initial'=>$initial,'target'=>$target];
}

function makeChallenge(array $state): array {
    $key=implode('/',[SEASON,$state['channel'],$state['challenge'],$state['difficulty'],$state['turn'],$state['level'],$state['segment']]);
    $random=randomStream($key);
    $corpus=readJson(dirname(__DIR__).'/corpus/'.$state['channel'].'.json');
    if (!$corpus || empty($corpus['scores']) || $corpus['scoreVersion']!==SCORE_VERSION) failure('challenge_unavailable',503);
    $score=$corpus['scores'][$random(count($corpus['scores']))];
    $kind=$state['challenge']==='mixed' ? ['copy','complete','melody'][$state['turn']%3] : $state['challenge'];
    $puzzle=$kind==='infinity'
        ? routePuzzle($score,$state['level'],$state['segment'],$random)
        : geometryPuzzle($score,$kind,tierOf($state['difficulty'],$state['turn']),$state['channel'],$random);
    return [$puzzle,$score,$corpus['digests']];
}

function visiblePuzzle(array $puzzle,string $access): array {
    if ($puzzle['kind']==='infinity') return $puzzle;
    if ($puzzle['kind']==='complete') {
        $data=array_intersect_key($puzzle,array_flip(['kind','tier','curve','visible']));
        return $access==='structured' ? $data+['points'=>$puzzle['points']] :
            $data+['vertices'=>count($puzzle['points']),'candidates'=>$puzzle['points'],'required'=>count($puzzle['missing'])];
    }
    if ($access==='structured') return $puzzle;
    return array_intersect_key($puzzle,array_flip(['kind','tier','times','curve']))+['demonstration'=>$puzzle['points']];
}

function grade(array $puzzle,array $answer): bool {
    if ($puzzle['kind']==='infinity') {
        if (count($answer)!==count($puzzle['rows'])) return false;
        $state=$puzzle['initial']; $previous=-1;
        foreach ($answer as $i=>$j) {
            $move=$puzzle['rows'][$i][$j]??null;
            if (!$move || ($move['gate']!==null && $move['gate']!==$previous)) return false;
            $state=routeMove($state,$move,$puzzle['registers'],$puzzle['modulus']);
            $previous=$j;
        }
        return $state===$puzzle['target'];
    }
    if ($puzzle['kind']==='complete') {
        if (count($answer)!==2*count($puzzle['missing'])) return false;
        $edge=static fn(array $p): int=>min($p)*12+max($p);
        $got=array_map($edge,array_chunk($answer,2));
        $expected=array_map($edge,$puzzle['missing']);
        sort($got,SORT_NUMERIC);sort($expected,SORT_NUMERIC);
        return $got===$expected;
    }
    return $answer===$puzzle['points']||(!$puzzle['ordered']&&$answer===array_reverse($puzzle['points']));
}
