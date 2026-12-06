import { installWebGL } from './gl';
import { surfaceSuite } from './surface.suite';

installWebGL(false);
surfaceSuite('flat');
