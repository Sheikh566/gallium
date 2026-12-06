import { installWebGL } from './gl';
import { toastSuite } from './toast.suite';

installWebGL(false);
toastSuite('flat');
