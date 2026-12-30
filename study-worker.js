import {challenges,gradeExercise} from "./exercises.js";
self.onmessage=e=>self.postMessage(gradeExercise(challenges.find(c=>c.id===e.data.id),e.data.source));
