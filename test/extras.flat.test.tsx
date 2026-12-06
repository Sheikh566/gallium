import { installWebGL } from './gl';
import { extrasSuite } from './extras.suite';

installWebGL(false);
extrasSuite('flat');
