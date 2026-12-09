<?php
// SPDX-License-Identifier: AGPL-3.0-only
declare(strict_types=1);
namespace Pythagoras;
if (!defined("PYTHAGORAS_ENTRY")) { http_response_code(404); exit; }

function stringQuery(array $query,string $key,string $default=''): string {
    $value=$query[$key]??$default;
    if (!is_string($value)||strlen($value)>256*4) failure('invalid_filter');
    return $value;
}

function numberQuery(array $query,string $key,int $default,int $max): int {
    $value=stringQuery($query,$key,(string)$default);
    if (!preg_match('/\A[1-9][0-9]{0,5}\z/D',$value)||(int)$value>$max) failure('invalid_page');
    return (int)$value;
}

function parseFilters(array $query): array {
    $allowed=['actor'=>['human','ai-assisted','agent'],'access'=>['visual'],'channel'=>CHANNELS,'challenge'=>CHALLENGES,
        'difficulty'=>array_keys(DIFFICULTIES),'version'=>[VERSION],'season'=>[SEASON]];
    $filter=[];
    foreach ($allowed as $key=>$values) {
        $value=stringQuery($query,$key);
        if ($value==='') continue;
        if (!in_array($value,$values,true)) failure('invalid_filter');
        if ($key!=='version'&&$key!=='season') $filter[$key]=$value;
    }
    $id=stringQuery($query,'result');
    if ($id!=='') {
        if (!preg_match('/\A[0-9a-f]{24}\z/D',$id)) failure('invalid_entry');
        $filter['id']=$id;
    }
    $start=stringQuery($query,'startLevel');
    if ($start!=='') {
        if (!levelValid($start)) failure('invalid_level');
        $filter['startLevel']=$start;
    }
    $after=null; $before=null;
    foreach (['after','before'] as $name) {
        $value=stringQuery($query,$name);
        if ($value==='') continue;
        if (strlen($value)>40||!preg_match('/\A\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2}))?\z/D',$value)) failure('invalid_time');
        $time=strtotime($value.' '.(strlen($value)===10?'UTC':''));
        if ($time===false) failure('invalid_time');
        if ($name==='after') $after=$time;
        else $before=$time;
    }
    $period=stringQuery($query,'period','all');
    $durations=['day'=>86400,'week'=>604800,'month'=>2592000,'all'=>0];
    if (!isset($durations[$period])) failure('invalid_period');
    if ($durations[$period]) $after=max($after??0,intdiv(time(),30)*30-$durations[$period]);
    $search=textField($query['q']??null,48);
    $sort=stringQuery($query,'sort','score');
    if (!in_array($sort,['score','level','solved','recent'],true)) failure('invalid_sort');
    return [$filter,$search,$after,$before,$sort];
}

function rankCompare(array $a,array $b,string $by): int {
    $level=decimalCompare($b[2],$a[2]);
    $score=$b[1]<=>$a[1];
    $solved=$b[4]<=>$a[4];
    $time=$a[5]<=>$b[5];
    $main=match($by) {
        'level'=>$level ?: decimalCompare($b[3],$a[3]) ?: $score,
        'solved'=>$solved ?: $score,
        'recent'=>-$time,
        default=>$score ?: $level ?: $solved
    };
    return $main ?: $time ?: strcmp($a[6],$b[6]);
}

final class Ranking {
    public function __construct(private readonly Store $store) {}

    private function matches(array $row,array $filter,string $search,?int $after,?int $before): bool {
        foreach ($filter as $key=>$value) if ($row[$key]!==$value) return false;
        if ($search!=='' && preg_match('~'.preg_quote($search,'~').'~iu',$row['name'])!==1) return false;
        if ($after===null && $before===null) return true;
        $timestamp=strtotime($row['achievedAt']);
        return ($after===null||$timestamp>=$after)&&($before===null||$timestamp<=$before);
    }

    private function index(array $criteria): array {
        [$filter,$search,$after,$before,$sort]=$criteria;
        $disk=$this->store->disk;
        $key=hash('sha256',serial([$disk->generation(),$criteria]));
        $slot=hexdec(substr($key,0,2))%CACHE_SLOTS;
        $path=$disk->path.'/cache/'.$slot.'.php';
        try {$cached=readJson($path);}
        catch (ApiFailure) {$cached=null;}
        if ($cached && $cached['key']===$key) return $cached;
        // Hold only sortable projections. Full result records are materialized for the requested page.
        $index=[];$counts=['results'=>0,'players'=>0,'humans'=>0,'agents'=>0,'assisted'=>0];
        foreach ($this->store->owners() as $id=>$a) {
            $human=false;$agent=false;$assisted=false;
            foreach ($a['rows'] as $cohort=>$row) {
                if (!$this->matches($row,$filter,$search,$after,$before)) continue;
                $index[]=[$id.$cohort,$row['score'],$row['maxLevel'],$row['maxSegmentsSolved'],$row['solved'],$row['achievedAt'],$row['id']];
                if ($row['actor']==='human') $human=true; elseif ($row['actor']==='agent') $agent=true; else $assisted=true;
            }
            if ($human||$agent||$assisted) $counts['players']++;
            if ($human) $counts['humans']++;
            if ($agent) $counts['agents']++;
            if ($assisted) $counts['assisted']++;
        }
        usort($index,static fn($a,$b)=>rankCompare($a,$b,$sort));
        $counts['results']=count($index);
        $result=['key'=>$key,'counts'=>$counts,'pointers'=>array_column($index,0)];
        unset($index);
        try {
            $disk->lock('cache-'.$slot,LOCK_EX,static function()use($path,$result) {
                replaceJson($path,$result,false);
            });
        } catch (ApiFailure) {
            // The cache is disposable; the consistent answer is already computed.
        }
        return $result;
    }

    private function rows(array $pointers,int $rank=1): \Generator {
        $last=null;$owner=null;
        foreach ($pointers as $pointer) {
            $id=substr($pointer,0,64);
            if ($id!==$last) {
                $owner=readJson($this->store->disk->item('owners',$id));
                $last=$id;
            }
            $row=$owner['rows'][substr($pointer,64)]??null;
            if (!$row) failure('storage_read_failed',503);
            yield ['rank'=>$rank++]+$row;
        }
    }

    public function leaderboard(array $query,bool $top): array {
        $filters=parseFilters($query);
        $page=$top?1:numberQuery($query,'page',1,10000);
        $limit=$top?10:numberQuery($query,'limit',25,100);
        return $this->store->disk->lock('ranking',LOCK_SH,function()use($filters,$page,$limit) {
            $index=$this->index($filters);
            $offset=($page-1)*$limit;
            $range=array_slice($index['pointers'],$offset,$limit);
            return ['schema'=>SCHEMA,'season'=>SEASON,'version'=>VERSION,'sort'=>$filters[4],
                'page'=>$page,'limit'=>$limit,'counts'=>$index['counts'],'rows'=>iterator_to_array($this->rows($range,$offset+1),false)];
        });
    }

    public function prepareExport(array $query,string $format,string $timestamp) {
        $filters=parseFilters($query);
        $disk=$this->store->disk;
        $stream=fopen('php://temp/maxmemory:1048576','w+b');
        if (!$stream) failure('storage_write_failed',503);
        try {
            $disk->lock('ranking',LOCK_SH,function()use($query,$format,$filters,$timestamp,$stream) {
                $index=$this->index($filters);
                if ($format==='csv') {
                    self::write($stream,"\xEF\xBB\xBF");
                    self::csv($stream,CSV_FIELDS);
                } else {
                    $header=serial(['schema'=>SCHEMA,'version'=>VERSION,'season'=>SEASON,'exportedAt'=>$timestamp,'filters'=>(object)$query]);
                    self::write($stream,substr($header,0,-1).',"rows":[');
                }
                $count=0;
                foreach ($this->rows($index['pointers']) as $row) {
                    if ($format==='csv') self::csv($stream,array_map(static fn($field)=>csvCell($row[$field]??null),CSV_FIELDS));
                    else self::write($stream,($count?',':'').serial($row));
                    $count++;
                }
                if ($format==='json') self::write($stream,'],"count":'.$count.'}');
            });
            rewind($stream);
            return $stream;
        } catch (\Throwable $e) {
            fclose($stream);
            throw $e;
        }
    }

    private static function write($stream,string $data): void {
        if (fwrite($stream,$data)!==strlen($data)) failure('storage_write_failed',503);
    }
    private static function csv($stream,array $cells): void {
        if (fputcsv($stream,$cells,',','"','',"\r\n")===false) failure('storage_write_failed',503);
    }
}

const CSV_FIELDS=['rank','id','name','defaultName','actor','access','channel','challenge','difficulty','startLevel','score','maxLevel',
    'maxSegmentsSolved','solved','attempts','accuracy','achievedAt','version','scoreVersion','season','verified','identityStatus','agent'];

function csvCell(mixed $value): string {
    if ($value===null) return '';
    if (is_bool($value)) return $value?'true':'false';
    if (is_array($value)) return serial($value);
    $text=(string)$value;
    return preg_match('/\A[\p{Z}\s\x{FEFF}]*[=+\-@\t\r\n＝＋－＠]/u',$text) ? "'".$text : $text;
}
