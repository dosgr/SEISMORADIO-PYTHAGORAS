exec(open('dev/update.py').read().split('for file in')[0])
patch('audio.js',('queue.push({rate,algorithm:',"queue.push({rate,performance:{rate,program:this.program,bars:[]},algorithm:"),('const k=f.rate/rate;',"""const k=f.rate/rate;
    if(f.performance.bars.length>=256)return;
    f.performance.bars.push([j,rate]);"""),('return {before:frame.before,inputs:frame.inputs,phrase:frame.phrase};','return {before:frame.before,inputs:frame.inputs,phrase:frame.phrase,performance:frame.performance};'))
patch('proof.js',("import {analyze,", "import {arrangeProgram,replayTempo} from './genesis/performance.mjs';\nimport {analyze,"),("    if(JSON.stringify(expected)!==JSON.stringify(phrases?frame.phrase:frame.bar))","""    let played=expected;
    if(phrases&&frame.performance)played=replayTempo(expected,frame.performance,proof.algorithm===version);
    if(JSON.stringify(played)!==JSON.stringify(phrases?frame.phrase:frame.bar))"""))
