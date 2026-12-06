import { installWebGL } from './gl';
import { controlsSuite } from './controls.suite';

installWebGL(false);
controlsSuite('flat');
