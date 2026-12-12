# Research only. Input el_GR-rapunzelina-medium.onnx
from pathlib import Path
import onnx as o,json
from onnx import helper as h,TensorProto as T
m=o.load('lab/gr.onnx');g=m.graph
ns=list(g.node);del g.node[:]
for node in ns:
 if 'w_ceil' not in node.output:g.node.append(node);continue
 node.output[0]='predicted'
 g.node.append(node)
 for name,dims in [('groups',['n',6]),('distribute',[6,'n']),('beats',[1,1,6])]:
  g.input.append(h.make_tensor_value_info(name,T.FLOAT,dims))
 for op,a,out in [('MatMul',['predicted','groups'],'timed'),('Sub',['beats','timed'],'diff'),('Relu',['diff'],'extra'),('MatMul',['extra','distribute'],'added'),('Round',['added'],'rounded'),('Add',['predicted','rounded'],'w_ceil')]:
  g.node.append(h.make_node(op,a,[out]))
g.output.append(h.make_tensor_value_info('w_ceil',T.FLOAT,[1,1,'n']))
del g.value_info[:]
o.checker.check_model(m)
d=Path('dev/src/gaia/neural');o.save(m,d/'greek.onnx')
(d/'el-phones.json').write_text(json.dumps({c:a[0]for c,a in json.load(open('lab/gr.onnx.json'))['phoneme_id_map'].items()},ensure_ascii=False))
