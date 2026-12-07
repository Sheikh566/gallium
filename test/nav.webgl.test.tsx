import { installWebGL } from './gl';
import { navSuite } from './nav.suite';

installWebGL(true);
navSuite('webgl');
