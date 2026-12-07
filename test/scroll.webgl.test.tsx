import { installWebGL } from './gl';
import { scrollSuite } from './scroll.suite';

installWebGL(true);
scrollSuite('webgl');
