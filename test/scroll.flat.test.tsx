import { installWebGL } from './gl';
import { scrollSuite } from './scroll.suite';

installWebGL(false);
scrollSuite('flat');
