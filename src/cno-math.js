#!/usr/bin/env node
/**
# [cno-math.js](src/cno-math.js)
> Missing math library functions.

Author: Anadian

Code license: MIT
```
	Copyright 2025 Anadian
	Permission is hereby granted, free of charge, to any person obtaining a copy of this 
software and associated documentation files (the "Software"), to deal in the Software 
without restriction, including without limitation the rights to use, copy, modify, 
merge, publish, distribute, sublicense, and/or sell copies of the Software, and to 
permit persons to whom the Software is furnished to do so, subject to the following 
conditions:
	The above copyright notice and this permission notice shall be included in all copies 
or substantial portions of the Software.
	THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, 
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A 
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT 
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF 
CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE 
OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
Documentation License: [![Creative Commons License](https://i.creativecommons.org/l/by-sa/4.0/88x31.png)](http://creativecommons.org/licenses/by-sa/4.0/)
> The source-code comments and documentation are written in [GitHub Flavored Markdown](https://github.github.com/gfm/).

*/

//# Dependencies
	//## Internal
	import Vector from './cno-vector.js';
	import { removeFromArrayAt } from './cno-utility.js';
	import { assertInstanceof } from './cno-assert.js';
	import { returnNull } from './cno-noop.js';
	//## Standard
	//## External
	//import { _.clamp, _.inRange, eq, gte, gt, lte, lt } from 'lodash';
	import _ from 'lodash';
	import * as MathJS from 'mathjs';

//# Constants
const FILENAME = 'cno-math.js';

const PI = 3.14159265358979323;
const SQRT3 = Math.sqrt( 3 );
const CONSTANTS = {};
Object.defineProperties( CONSTANTS, {
	PI: {
		value: PI,
		enumerable: true
	},
	HALF_PI: {
		value: PI / 2,
		enumerable: true
	},
	SQRT3: {
		value: SQRT3,
		enumerable: true
	},
	SQRT1_3: {
		value: SQRT3 / 3,
		enumerable: true
	},
	DEG_TO_RAD: {
		value: PI / 180,
		enumerable: true
	},
	RAD_TO_DEG: {
		value: 180 / PI,
		enumerable: true
	}
} );
const COMPARISON_PRIMITIVES = {};
Object.defineProperties( COMPARISON_PRIMITIVES, {
	equal: {
		value: _.eq,
		enumerable: true
	},
	greaterOrEqual: {
		value: _.gte,
		enumerable: true
	},
	greater: {
		value: _.gt,
		enumerable: true
	},
	lesserOrEqual: {
		value: _.lte,
		enumerable: true
	},
	lesser: {
		value: _.lt,
		enumerable: true
	}
} );
const BOUND_TYPE = {};
Object.defineProperties( BOUND_TYPE, {
	NORMAL: {
		value: 0, // Inclusive on lower bound, exclusive on upper bound.
		enumerable: true
	},
	INCLUSIVE: {
		value: 1, // Inclusive on both
		enumerable: true
	},
	EXCLUSIVE: {
		value: 2, // Exclusive on both
		enumerable: true
	}
} );
//## Errors

//# Global Variables
/**## Functions*/

function bitRotateLeft( bitsize, x, places ){
	const bitmask = 2**bitsize - 1; // Needed for javascript because all numbers are 64-bit.
	return ( ( x << places | x >> ( bitsize - places ) ) & bitmask );
}
function bitRotateRight( bitsize, x, places ){
	const bitmask = 2**bitsize - 1; // Needed for javascript because all numbers are 64-bit.
	return ( ( x >> places | x << ( bitsize - places ) ) & bitmask );
}
function clamp( input, min, max ){
	return _.clamp( input, min, max );
} // use _.clamp
function overflow( input, min, max ){
	var _return = 0.0;
	const range = ( max - min );
	if( input < min ){
		_return = ( max - ( ( min - input ) % range ) );
	} else if( input > max ){
		_return = ( min + ( ( input - max ) % range ) );
	} else{
		_return = input;
	}
	return _return;
}
function inRange( input, min, max ){
	return _.inRange( input, min, max );
} // use _.inRange
// InRange: use _._.inRange
function normalisePolarAngle( angle_deg ){
	return overflow( angle_deg, 0, 360 );
}
function Bound( min, max, mode = BOUND_TYPE.NORMAL ){
	if( !new.target ){
		return new Bound( min, max, mode );
	}
	Object.defineProperties( this, {
		mode: {
			value: mode,
			writable: true,
			enumerable: true
		},
		lower: {
			value: min,
			writable: true,
			enumerable: true
		},
		upper: {
			value: max,
			writable: true,
			enumerable: true
		},
		higher: {
			get(){
				return this.upper;
			},
			enumerable: false
		},
		size: {
			get(){
				return this.upper - this.lower;
			},
			enumerable: true
		},
		inNormal: {
			value: ( x ) => { return inRange( x, this.lower, this.upper ); },
			enumerable: false
		},
		inInclusive: {
			value: ( x ) => { return COMPARISON_PRIMITIVES.greaterOrEqual( x, this.lower ) && COMPARISON_PRIMITIVES.lesserOrEqual( x, this.upper ); },
			enumerable: false
		},
		inExclusive: {
			value: ( x ) => { return COMPARISON_PRIMITIVES.greater( x, this.lower ) && COMPARISON_PRIMITIVES.lesser( x, this.upper ); },
			enumerable: false
		},
		isIn: {
			value: ( x ) => {
				var _return = false;
				switch( this.mode ){
					case BOUND_TYPE.INCLUSIVE: _return = this.inInclusive( x ); break;
					case BOUND_TYPE.EXCLUSIVE: _return = this.inExclusive( x ); break;
					default: _return = this.inNormal( x ); break;
				}
				return _return;
			},
			enumerable: false
		},
		overlap: {
			value: ( bound ) => {
				var _return = 0;
				if( this.isIn( bound.lower ) ){
					_return |= 0b01;
				}
				if( this.isIn( bound.upper ) ){
					_return |= 0b10;
				}
				if( bound.isIn( this.lower ) ){
					_return |= 0b0100;
				}
				if( bound.isIn( this.upper ) ){
					_return |= 0b1000;
				}
				return _return;
			},
			enumerable: false
		},
		min: {
			value: ( x ) => {
				if( COMPARISON_PRIMITIVES.lesserOrEqual( x, this.upper ) ) return x;
				else return this.upper;
			},
			enumerable: false
		},
		max: {
			value: ( x ) => {
				if( COMPARISON_PRIMITIVES.greaterOrEqual( x, this.lower ) ) return x;
				else return this.lower;
			},
			enumerable: false
		},
		clamp: {
			value: ( x ) => {
				return this.min( this.max( x ) );
			},
			enumerable: false
		},
		merge: {
			value: ( bound ) => {
				this.lower = Math.min( this.lower, bound.lower );
				this.upper = Math.max( this.upper, bound.upper );
			},
			enumerable: false
		},
		toString: {
			value: () => {
				return `${this.mode === BOUND_TYPE.EXCLUSIVE ? '(' : '['}${this.lower},${this.upper}${this.mode === BOUND_TYPE.INCLUSIVE ? ']' : ')'}`;
			},
			enumerable: false
		}
	} );
	return this;
} // Bound
Bound.assertBound = function( bound ){
	assertInstanceof( bound, Bound );
}
Bound.isBound = function( bound, log_function = returnNull ){
	var _return = false;
	try{
		Bound.assertBound( bound );
		_return = true;
	} catch( error ){
		log_function( error );
		_return = false;
	}
	return _return;
}
Object.defineProperties( Bound, {
	sortLowestFirst: {
		value: function( bound_a, bound_b ){
			return bound_a.lower - bound_b.lower;
		},
		writable: false,
		enumerable: true
	},
	MODES: {
		value: BOUND_TYPE,
		writable: false,
		enumerable: true
	}
} );
function BoundList(){
	if( !new.target ){
		return new BoundList();
	}
	Object.defineProperties( this, {
		boundsArray: {
			value: [],
			writable: true,
			enumerable: true
		},
		bounds: {
			get(){
				return this.boundsArray.length;
			},
			enumerable: true
		},
		lowest: {
			get(){
				return this.boundsArray[0].lower;
			},
			enumerable: true
		},
		highest: {
			get(){
				return this.boundsArray[this.bounds - 1].upper;
			},
			enumerable: true
		},
		sortLowestFirst: {
			value: () => {
				this.boundsArray.sort( Bound.sortLowestFirst );
			},
			enumerable: false
		},
		reduce: {
			value: () => {
				var need_repeat = false;
				do{
					need_repeat = false;
					for( var i = 0; i < ( this.bounds - 1 ); i++ ){
						var bound_a = this.boundsArray[i];
						for( var j = (i + 1); j < this.bounds; ){
							var bound_b = this.boundsArray[j];
							var overlap_report = bound_a.overlap( bound_b );
							if( overlap_report != 0 ){
								// Remove bound_b
								bound_a.merge( bound_b );
								this.boundsArray[i] = bound_a;
								this.boundsArray = removeFromArrayAt( this.boundsArray, j );
								need_repeat = true;
							} else{
								j++;
							}
						} // for j
					} // for i
				} while( need_repeat );
				this.sortLowestFirst();
			},
			enumerable: false
		},
		mergeAdd: {
			value: ( new_bound ) => {
				var merged = false;
				for( var i = 0; i < this.bounds; i++ ){
					var overlap_report = this.boundsArray[i].overlap( new_bound );
					if( overlap_report != 0 ){
						this.boundsArray[i].merge( new_bound );
						merged = true;
						i = this.bounds;
					}
				}
				if( merged === false ){
					this.boundsArray.push( new_bound );
					this.reduce();
				}
			},
			enumerable: false
		},
		isIn: {
			value: ( x ) => {
				var _return = false;
				for( const bound of this.boundsArray ){
					if( bound.isIn( x ) ){
						_return = true;
						break;
					}
				}
				return _return;
			},
			enumerable: false
		}
	} );
} // BoundList

const NAMESPACE = { ...MathJS, ...CONSTANTS, ...COMPARISON_PRIMITIVES };
Object.defineProperties( NAMESPACE, {
	Vector: {
		value: Vector,
		enumerable: true
	},
	bitRotateLeft: {
		value: bitRotateLeft,
		enumerable: true
	},
	bitRotateRight: {
		value: bitRotateRight,
		enumerable: true
	},
	clamp: {
		value: clamp,
		enumerable: true
	},
	inRange: {
		value: inRange,
		enumerable: true
	},
	overflow: {
		value: overflow,
		enumerable: true
	},
	normalisePolarAngle: {
		value: normalisePolarAngle,
		enumerable: true
	},
	Bound: {
		value: Bound,
		enumerable: true
	},
	BoundList: {
		value: BoundList,
		enumerable: true
	}
} );

export { NAMESPACE as default, /*...MathJS, ...CONSTANTS, ...COMPARISON_PRIMITIVES,*/ Vector, bitRotateLeft, bitRotateRight, clamp, inRange, overflow, normalisePolarAngle, Bound, BoundList };

// cno-math.js EOF

