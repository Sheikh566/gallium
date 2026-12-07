import { installWebGL } from './gl';
import { navSuite } from './nav.suite';

installWebGL(false);
navSuite('flat');
