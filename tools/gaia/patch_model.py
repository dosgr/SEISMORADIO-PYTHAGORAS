# Convert Kokoro ONNX quantized release to score-directed duration and melodic contour.
import onnx as o, numpy as np, json, os
from onnx import helper as h, TensorProto as T
m=o.load('model_quantized.onnx');g=m.graph
print([i.name for i in g.input])
nodes=list(g.node)
for n in nodes:
 for i,name in enumerate(n.input):
  if name=='/encoder/Round_output_0':n.input[i]='ticks'
  if name=='/encoder/Squeeze_output_0':n.input[i]='melody'
del g.node[:]
needed={'waveform'}
for n in reversed(nodes):
 if needed.intersection(n.output):
  g.node.insert(0,n);needed.update(n.input)
for item in list(g.initializer):
 if item.name not in needed:g.initializer.remove(item)
for item in list(g.input):
 if item.name not in needed:g.input.remove(item)
g.input.extend([h.make_tensor_value_info('ticks',T.FLOAT,[1,'sequence_length']),h.make_tensor_value_info('melody',T.FLOAT,[1,'f0_frames'])])
del g.value_info[:]
print(len(g.node),[i.name for i in g.input])
o.checker.check_model(m)
o.save(m,'score.onnx')
print(os.stat('score.onnx').st_size)
json.dump(json.load(open('tokenizer.json'))['model']['vocab'],open('tokens.json','w'),ensure_ascii=False)
