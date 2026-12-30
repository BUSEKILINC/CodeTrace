import {runC} from "./c-interpreter.js";
self.onmessage=e=>{const {source,input}=e.data;self.postMessage(runC(source,input));};
