import { installWebGL } from './gl';
import { foundationSuite } from './foundation.suite';

installWebGL(false);
foundationSuite('flat');
