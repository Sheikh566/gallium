import { installWebGL } from './gl';
import { a11ySuite } from './a11y.suite';

installWebGL(true);
a11ySuite('webgl');
