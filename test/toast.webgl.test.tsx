import { installWebGL } from './gl';
import { toastSuite } from './toast.suite';

installWebGL(true);
toastSuite('webgl');
