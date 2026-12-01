import { installWebGL } from './gl';
import { a11ySuite } from './a11y.suite';

installWebGL(false);
a11ySuite('flat');
