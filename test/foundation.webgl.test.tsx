import { installWebGL } from './gl';
import { foundationSuite } from './foundation.suite';

installWebGL(true);
foundationSuite('webgl');
