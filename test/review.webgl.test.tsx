import { installWebGL } from './gl';
import { reviewSuite } from './review.suite';

installWebGL(true);
reviewSuite('webgl');
