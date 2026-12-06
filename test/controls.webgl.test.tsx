import { installWebGL } from './gl';
import { controlsSuite } from './controls.suite';

installWebGL(true);
controlsSuite('webgl');
