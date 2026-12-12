<?php
if (str_ends_with($_SERVER['REQUEST_URI'],'greek.onnx')) { http_response_code(404);exit; }
return false;
