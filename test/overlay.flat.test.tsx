import { installWebGL } from './gl';
import { overlaySuite } from './overlay.suite';

installWebGL(false);
overlaySuite('flat');
