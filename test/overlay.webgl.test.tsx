import { installWebGL } from './gl';
import { overlaySuite } from './overlay.suite';

installWebGL(true);
overlaySuite('webgl');
