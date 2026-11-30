#!/usr/bin/env node
/**
# [cno-vector.js](src/cno-vector.js)
> Robust vectors with arbitrary dimensions.

Author: Anadian

Code license: MIT
```
	Copyright 2024 Anadian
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
	import { SQRT1_2, TAU, PI, HALF_PI, QUARTER_PI, DEG_TO_RAD, RAD_TO_DEG } from './cno-constants.js';
	import { overflow, normalisePolarAngle } from './cno-math.js';
	import { assertGreaterThan, assertLessThan, deepStrictEqual } from './cno-assert.js';
	import deriveOptions from './cno-options.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-vector.js';
//## Errors

//# Global Variables
/**## Functions*/
/**
### Vector
> Vector type smart constructor.
#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object? | Additional options to pass to the smart constructor. |

##### Options Properties
| name | type | description |
| --- | --- | --- |
| packageMeta | PackageMeta? | An instance of [simple-package-meta](https://github.com/Anadian/simple-package-meta) to be used by this instance and any subclasses initialised along with it. |
| logger | object? | The logger to be used by this instance. |
| config | ConfigManager? | The [cno-config-manager] instance to be used by the created instance. |
| dimensions | number? | Create the Vector with this many dimensions filled with `defaultValue` [default: 1] |
| defaultValue | number? | The default value to fill the vector with [default: 0] |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if `input_options` is neither an object nor `null` |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Use `new.target`. |
| 0.0.0 | Introduced |
*/
export default function Vector( input_options ){
	if( !new.target ){
		var argArr = Array.from( arguments );
		return ( new Vector( ...argArr ) );
	}
	const FUNCTION_NAME = 'Vector';
	const DEFAULT_OPTIONS = {
		dimensions: 1,
		defaultValue: 0
	};
	this.dim = [];
	Object.defineProperties( this, {
		//base
		length: {
			get(){ return this.dim.length }
		},
		x: {
			get(){ return this.dim[0]; },
			set( value ){ this.dim[0] = value; }
		},
		y: {
			get(){ return this.dim[1]; },
			set( value ){ this.dim[1] = value; }
		},
		z: {
			get(){ return this.dim[2]; },
			set( value ){ this.dim[2] = value; }
		},
		t: {
			get(){ return this.dim[3]; },
			set( value ){ this.dim[3] = value; }
		},
		array2d: {
			get(){
				return [ this.x, this.y ];
			},
			set( value ){
				this.x = value[0];
				this.y = value[1];
			}
		},
		array3d: {
			get(){
				return [ this.x, this.y, this.z ];
			},
			set( value ){
				this.array2d = value;
				this.z = value[2];
			}
		},
		array4d: {
			get(){
				return [ this.x, this.y, this.z, this.t ];
			},
			set( value ){
				this.array3d = value;
				this.t = value[3];
			}
		},
		vec2d: {
			get(){
				return new Vector( this.array2d );
			}
		},
		vec3d: {
			get(){
				return new Vector( this.array3d );
			}
		},
		vec4d: {
			get(){
				return new Vector( this.array4d );
			}
		},
		//multiple
		r: {
			get(){ 
				var _return = Number.NaN;
				if( this.length === 2 ){
					_return = this.radius;
				} else{
					_return = this.x; 
				}
				return _return;
			},
			set( value ){
				if( this.length === 2 ){
					this.radius = value;
				} else{
					this.x = value; 
				}
			}
		},
		a: {
			get(){
				var _return = Number.NaN;
				if( this.length === 2 ){
					_return = this.innerAngle; 
				} else{
					_return = this.t;
				}
				return _return;
			},
			set( value ){ 
				if( this.length === 2 ){
					this.innerAngle = value; 
				} else{
					this.t = value;
				}
			}
		},
		w: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 5 ){
					_return = this.t;
				} else{
					_return = this.z;
				}
				return _return;
			},
			set( value ){ 
				if( this.length >= 5 ){
					this.t = value;
				} else{
					this.z = value;
				}
			}
		},
		h: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 5 ){
					_return = this.dim[4];
				} else{
					_return = this.t;
				}
				return _return;
			},
			set( value ){ 
				if( this.length >= 5 ){
					this.dim[4] = value;
				} else{
					this.t = value;
				}
			}
		},
		d: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 5 ){
					_return = this.dim[5];
				} else{
					_return = this.direction;
				}
				return _return;
			},
			set( value ){
				if( this.length >= 5 ){
					this.dim[5] = value;
				} else{
					this?.logger?.log( `Vector:d:set before ${this.direction} value ${value}` );
					this.direction = value;
					this?.logger?.log( `Vector:d:set after ${this.direction}` );
				}
			}
		},
		//derived
		radius: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 2 ){
					_return = ((this.x**2) + (this.y**2))**(1/2);
				} else{
					_return = this.x;
				}
				return _return;
			},
			set( value ){
				var radius = this.radius;
				this.x *= value / radius;
				this.y *= value / radius; 
			}
		},
		magnitude: {
			get(){ 
				var ans = this.radius;
				for( var i = 2; i < this.length; i++ ){
					ans = ((ans**2) + (this.dim[i]**2))**(1/2);
				}
				return ans;
			},
			set( value ){
				this.scale( value / this.magnitude );
			}
		},
		innerAngle: {
			get(){
				//return Math.atan( Math.abs(this.y) / Math.abs(this.x) );
				return this.angleRadiansEastAnti;
			},
			set( value ){
				this.angleRadiansEastAnti = value;
			}
		},
		cartesianAngle: {
			get(){
				return Vector.cartesianAngle( this );
			}
		},
		area: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 4 ){
					_return = (this.z * this.t);
				} else if( this.length >= 2 ){
					_return = (this.x * this.y);
				}
				return _return;
			}
		},
		volume: {
			get(){
				var _return = Number.NaN;
				if( this.length >=6 ){
					_return = (this.w * this.h * this.d);
				} else if( this.length >= 3 ){
					_return = ( this.x * this.y * this.z );
				}
				return _return;
			}
		},
		centre: {
			get(){
				var _return = Number.NaN;
				if( this.length >= 6 ){
					_return = new Vector( (this.x + (this.w / 2)), (this.y + (this.h / 2)), (this.z + (this.d / 2)) );
				} else if( this.length >= 4 ){
					_return = new Vector( (this.x + (this.w / 2)), (this.y + (this.h / 2)) );
				} else if( this.length == 3 ){
					_return = new Vector( (this.x / 2), (this.y / 2), (this.z / 2) );
				} else if(  this.length == 2  ){
					_return = new Vector( (this.x / 2), (this.y / 2) );
				}
				return _return;
			},
			set( vector ){
				if( this.length >= 4 ){
					this.x = (vector.x - (this.w / 2));
					this.y = (vector.y - (this.h / 2));
					if( this.length >= 6 ) this.z = (vector.z - (this.d / 2));
				} else{
					this.x = vector.x * 2;
					this.y = vector.y * 2;
					if( this.length === 3 ) this.z = vector.z * 2;
				}
			}
		},
		lowerBound: {
			get(){ return Math.min( this.x, this.y ); },
		},
		upperBound: {
			get(){ return Math.max( this.x, this.y ); },
		},
		lowest: { // Closest to -Inifinity
			get(){ return Math.min( ...this.dim ); }
		},
		highest: { // Closest to +Inifinity
			get(){ return Math.max( ...this.dim ); }
		},
		smallest: { //Closest to 0
			get(){
				var closest = this.x;
				for( let i = 1; i < this.length; i++ ){
					if( Math.abs( closest ) > Math.abs( this.dim[i] ) ){
						closest = this.dim[i];
					}
				}
				return closest;
			}
		},
		largest: {
			get(){
				var closest = this.x;
				for( let i = 1; i < this.length; i++ ){
					if( Math.abs( closest ) < Math.abs( this.dim[i] ) ){
						closest = this.dim[i];
					}
				}
				return closest;
			}
		},
		//alias
		dimensions: {
			get(){ return this.length; }
		},
		dims: {
			get(){ return this.length; }
		},
		m: {
			get(){ return this.magnitude; },
			set( value ){
				this.magnitude = value;
			}
		},
		direction: {
			get(){ return this.angleDegreesNorthClockwise; },
			set( value ){
				this?.logger?.log( `Vector:direction:set before=${this.angleDegreesNorthClockwise} value=${value}` );
				this.angleDegreesNorthClockwise = value;
				this?.logger?.log( `Vector:direction:set after=${this.angleDegreesNorthClockwise}` );
			}
		},
		g: {
			get(){ return this.y; },
			set( value ){ this.y = value; }
		},
		b: {
			get(){ return this.z; },
			set( value ){ this.z = value; }
		},
		start: {
			get(){ return this.x; },
			set( value ){ this.x = value; }
		},
		end: {
			get(){ return this.y; },
			set( value ){ this.y = value; }
		},
		//other forms
		array: {
			get(){ return this.dim; }
		},
		rect: {
			get(){
				return { x: this.x, y: this.y, w: this.w, h: this.h };
			},
			set( value ){
				this.x = value.x;
				this.y = value.y;
				this.w = value.w;
				this.h = value.h;
			}
		},
		prism: {
			get(){
				return { x: this.x, y: this.y, z: this.z, w: this.w, h: this.h, d: this.d };
			},
			set( value ){
				this.x = value.x;
				this.y = value.y;
				this.z = value.z;
				this.w = value.w;
				this.h = value.h;
				this.d = value.d;
			}
		},
		xy: {
			get(){
				return { x: this.x, y: this.y };
			},
			set( value ){
				this.x = value.x;
				this.y = value.y;
			}
		},
		xyz: {
			get(){
				return { x: this.x, y: this.y, z: this.z };
			},
			set( value ){
				this.x = value.x;
				this.y = value.y;
				this.z = value.z;
			}
		},
		rgb: {
			get(){
				return { r: this.x, g: this.y, b: this.z };
			},
			set( value ){
				this.r = value.r;
				this.g = value.g;
				this.b = value.b;
			}
		},
		rgba: {
			get(){
				return { r: this.x, g: this.y, b: this.z, a: this.t };
			},
			set( value ){
				this.r = value.r;
				this.g = value.g;
				this.b = value.b;
				this.a = value.a;
			}
		},
		origin: {
			get(){
				var _return = Number.NaN;
				if( this.length === 3 || this.length > 4 ){
					_return = this.xyz;
				} else{
					_return = this.xy;
				}
				return _return;
			},
			set( value ){
				if( this.length === 3 || this.length > 4 ){
					this.xyz = value;
				} else{
					this.xy = value;
				}
			}
		},
		offset: {
			get(){
				var _return = Number.NaN;
				if( this.length === 4 ){
					_return = { x: this.z, y: this.t };
				} else{
					_return = { x: this.w, y: this.h, d: this.d };
				}
				return _return;
			},
			set( value ){
				if( this.length === 4 ){
					this.z = value.x;
					this.t = value.y;
				} else{
					this.w = value.x;
					this.h = value.y;
					this.d = ( value.d !== undefined )? value.d : value.z; //Accept either the getter's own key (`d`) or the spatial alias (`z`).
				}
			}
		},
		line: {
			get(){
				return { start: this.origin, end: this.offset };
			},
			set( value ){
				this.origin = value.start;
				this.offset = value.end;
			}
		},
		euclidian: {
			get(){
				return { magnitude: this.magnitude, direction: this.innerAngle }
			},
			set( value ){
				var mag = value.m || value.magnitude || value.radius;
				var dir = value.d || value.direction || value.angle;
				this.x = (Math.cos(dir) * mag );
				this.y = (Math.sin(dir) * mag );
			}
		},
		sortedLowestFirst: {
			get(){
				return new Vector( this.toSorted( Vector.SORT_LOWEST_FIRST_FUNCTION ) );
			}
		},
		sortedHighestFirst: {
			get(){
				return new Vector( this.toSorted( Vector.SORT_HIGHEST_FIRST_FUNCTION ) );
			}
		},
		sortedSmallestFirst: {
			get(){
				return new Vector( this.toSorted( Vector.SORT_SMALLEST_FIRST_FUNCTION ) );
			}
		},
		sortedLargestFirst: {
			get(){
				return new Vector( this.toSorted( Vector.SORT_LARGEST_FIRST_FUNCTION ) );
			}
		},
		angleRadiansEastAnti: {
			get(){
				return Math.atan2( this.y, this.x );
			},
			set( value ){
				var radius = this.radius;
				this?.logger?.log( `Vector:angleRadiansEastAnti:set before x=${this.x} y=${this.y} radius=${radius} value=${value}` );
				this.x = radius * Math.cos( value );
				this?.logger?.log( `Vector:angleRadiansEastAnti:set during x=${this.x} y=${this.y} radius=${radius} value=${value}` );
				this.y = radius * Math.sin( value );
				this?.logger?.log( `Vector:angleRadiansEastAnti:set after x=${this.x} y=${this.y} radius=${radius} value=${value}` );
			}
		},
		angleRadiansNorthClockwise: {
			get(){
				return Math.atan2( this.x, this.y );
			},
			set( value ){
				var normalised_value = overflow( HALF_PI - value, 0, TAU );
				this?.logger?.log( `Vector:angleRadiansNorthClockwise:set before=${this.angleRadiansEastAnti} value=${value} normalised=${normalised_value}` );
				this.angleRadiansEastAnti = normalised_value;
				this?.logger?.log( `Vector:angleRadiansNorthClockwise:set after=${this.angleRadiansEastAnti}` );
			}
		},
		angleDegreesEastAnti: {
			get(){
				return this.angleRadiansEastAnti * RAD_TO_DEG;
			},
			set( value ){
				this?.logger?.log( `Vector:angleDegreesEastAnti:set before=${this.angleDegreesEastAnti} degrees=${value} radians=${value * DEG_TO_RAD}` );
				this.angleRadiansEastAnti = value * DEG_TO_RAD;
				this?.logger?.log( `Vector:angleDegreesEastAnti:set after=${this.angleDegreesEastAnti}` );
			}
		},
		angleDegreesNorthClockwise: {
			get(){
				//return normalisePolarAngle( 450/*(360+90)*/ - this.angleDegreesEastAnti );
				return this.angleRadiansNorthClockwise * RAD_TO_DEG;
			},
			set( value ){
				this?.logger?.log( `Vector:angleDegreesNorthClockwise:set before=${this.angleRadiansNorthClockwise} degrees=${value} radians=${value * DEG_TO_RAD}` );
				this.angleRadiansNorthClockwise = value * DEG_TO_RAD;
				this?.logger?.log( `Vector:angleDegreesNorthClockwise:set after=${this.angleRadiansNorthClockwise}` );
			}
		}
	} );
	var options = null;
	if( arguments.length === 1 ){
		if( Vector.isVector( input_options ) === true ){
			this.dim = [ ...input_options.dim ];
		} else if( Array.isArray( input_options ) === true ){
			this.dim = input_options;
		} else if( typeof(input_options) === 'number' ){
			assertGreaterThan( input_options, 0 );
			assertLessThan( input_options, Number.MAX_SAFE_INTEGER );
			for( var i = 0; i < input_options; i++ ){
				this.dim.push( 0 );
			}
		} else{
			options = deriveOptions( input_options, DEFAULT_OPTIONS );
			assertGreaterThan( options.dimensions, 0 );
			assertLessThan( options.dimensions, Number.MAX_SAFE_INTEGER );
			for( var i = 0; i < options.dimensions; i++ ){
				this.dim.push( options.defaultValue );
			}
		}
	} else{
		for( var i = 0; i < arguments.length; i++ ){
			deepStrictEqual( typeof( arguments[i] ), 'number', 'Multiple parametres given but some are not numbers.' );
			this.dim.push( arguments[i] );
		}
	}
	/*for( const key of Object.keys(options) ){
		this[key] = options[key];
	}*/
	for( const key of Object.getOwnPropertyNames( Array.prototype ) ){
		if( typeof( Array.prototype[key] ) === 'function' && !( key in this ) ) this[key] = Array.prototype[key].bind( this.dim ); //Inherit array methods onto Vector, without shadowing Vector's own members
	}
	return this;
}
Vector.prototype.toString = function( concise = false ){
	var _return = '[';
	if( concise !== true ){
		_return += ' ';
	}
	for( var i = 0; i < this.dim.length; i++ ){
		_return += this.dim[i];
		if( i < ( this.dim.length - 1 ) ){
			_return += ',';
		}
		if( concise !== true ){
			_return += ' ';
		}
	}
	_return += ']';
	return _return;
}
Vector.prototype.add = function( otherVector ){
	var vector = otherVector;
	if( !( otherVector instanceof Vector ) ){
		vector = new Vector( otherVector );
	}
	var limit = Math.min( this.dim.length, vector.dim.length );
	for( var i = 0; i < limit; i++ ){
		this.dim[i] += vector.dim[i];
	}
}
Vector.prototype.sub = function( otherVector ){
	var vector = otherVector;
	if( !( otherVector instanceof Vector ) ){
		vector = new Vector( otherVector );
	}
	var limit = Math.min( this.dim.length, vector.dim.length );
	for( var i = 0; i < limit; i++ ){
		this.dim[i] -= vector.dim[i];
	}
}
Vector.prototype.scale = function( scalar ){
	for( var i = 0; i < this.dim.length; i++ ){
		this.dim[i] *= scalar;
	}
}
Vector.prototype.dot = function( vector ){
	var ans = 0;
	var limit = Math.min( this.dim.length, vector.dim.length );
	for( var i = 0; i < limit; i++ ){
		ans += (this.dim[i] * vector.dim[i]);
	}
	return ans;
}
Vector.prototype.closestTo = function( point ){
	var closest = this.x;
	var difference = Math.abs( closest - point );
	for( let i = 1; i < this.length; i++ ){
		if( Math.abs( this.dim[i] - point ) < difference ){
			closest = this.dim[i];
			difference = Math.abs( closest - point );
		}
	}
	return closest;
}
Vector.prototype.sortComponentsLowestFirst = function(){
	this.dim.sort( ( a, b ) => {
		return a - b;
	} );
	return this;
}
Vector.prototype.sortComponentsHighestFirst = function(){
	this.dim.sort( ( a, b ) => {
		return b - a;
	} );
	return this;
}
Vector.prototype.sortComponentsSmallestFirst = function(){
	this.dim.sort( ( a, b ) => {
		return Math.abs(a) - Math.abs(b);
	} );
	return this;
}
Vector.prototype.sortComponentsLargestFirst = function(){
	this.dim.sort( ( a, b ) => {
		return Math.abs(b) - Math.abs(a);
	} );
	return this;
}
const COMPASS_ENUM = {};
Object.defineProperties( COMPASS_ENUM, {
	NORTHWEST: {
		value: -3,
		enumerable: true
	},
	NORTH: {
		value: -2,
		enumerable: true
	},
	Y_POSITIVE: {
		value: -2,
		enumerable: true
	},
	NORTHEAST: {
		value: -1,
		enumerable: true
	},
	EAST: {
		value: 0,
		enumerable: true
	},
	X_POSITIVE: {
		value: 0,
		enumerable: true
	},
	SOUTHEAST: {
		value: 1,
		enumerable: true
	},
	SOUTH: {
		value: 2,
		enumerable: true
	},
	Y_NEGATIVE: {
		value: 2,
		enumerable: true
	},
	SOUTHWEST: {
		value: 3,
		enumerable: true
	},
	WEST: {
		value: 4,
		enumerable: true
	},
	X_NEGATIVE: {
		value: 4,
		enumerable: true
	}
} );
const COMPASS_UNIT_VECTORS = {};
Object.defineProperties( COMPASS_UNIT_VECTORS, {
	NORTHWEST: {
		get(){ return new Vector( -SQRT1_2, SQRT1_2 ); },
		enumerable: true
	},
	NORTH: {
		get(){ return new Vector( 0, 1 ); },
		enumerable: true
	},
	NORTHEAST: {
		get(){ return new Vector( SQRT1_2, SQRT1_2 ); },
		enumerable: true
	},
	EAST: {
		get(){ return new Vector( 1, 0 ); },
		enumerable: true
	},
	SOUTHEAST: {
		get(){ return new Vector( SQRT1_2, -SQRT1_2 ); },
		enumerable: true
	},
	SOUTH: {
		get(){ return new Vector( 0, -1 ); },
		enumerable: true
	},
	SOUTHWEST: {
		get(){ return new Vector( -SQRT1_2, -SQRT1_2 ); },
		enumerable: true
	},
	WEST: {
		get(){ return new Vector( -1, 0 ); },
		enumerable: true
	}
} );
Object.defineProperties( Vector, {
	PI: {
		value: 3.14159265358979323
	},
	COMPASS_ENUM: {
		value: Object.freeze( COMPASS_ENUM ),
		enumerable: true
	},
	COMPASS_UNIT_VECTORS: {
		value: Object.freeze( COMPASS_UNIT_VECTORS ),
		enumerable: true
	},
	/*ORIGIN_ARRAY_6D: {
		value: [ 0, 0, 0, 0, 0, 0 ]
	},
	INDENTITY_ARRAY_6D:{
		value: [ 1, 1, 1, 1, 1, 1 ]
	},
	ORIGIN_VECTOR_1D: {
		value: new Vector( [ 0 ] )
	},
	IDENTITY_VECTOR_1D: {
		value: new Vector( [ 1 ] )
	},
	ORIGIN_VECTOR_2D: {
		value: new Vector( [ 0, 0 ] )
	},
	IDENTITY_VECTOR_2D: {
		value: new Vector( [ 1, 1 ] )
	},
	ORIGIN_VECTOR_3D: {
		value: new Vector( [ 0, 0, 0 ] )
	},
	IDENTITY_VECTOR_3D: {
		value: new Vector( [ 1, 1, 1 ] )
	},
	ORIGIN_VECTOR_4D: {
		value: new Vector( [ 0, 0, 0, 0 ] )
	},
	IDENTITY_VECTOR_4D: {
		value: new Vector( [ 1, 1, 1, 1 ] )
	},
	ORIGIN_VECTOR_5D: {
		value: new Vector( [ 0, 0, 0, 0, 0 ] )
	},
	IDENTITY_VECTOR_5D: {
		value: new Vector( [ 1, 1, 1, 1, 1 ] )
	},
	ORIGIN_VECTOR_6D: {
		value: new Vector( [ 0, 0, 0, 0, 0, 0 ] )
	},
	IDENTITY_VECTOR_6D: {
		value: new Vector( [ 1, 1, 1, 1, 1, 1 ] )
	},
	SORT_LOWEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return a - b;
		}
	},
	SORT_HIGHEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return b - a;
		}
	},
	SORT_SMALLEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(a) - Math.abs(b);
		}
	},
	SORT_LARGEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(b) - Math.abs(a);
		}
	}*/
} );
// Sort comparator functions, used by the `sorted*` accessors and by the `sortComponents*` prototype methods.
Object.defineProperties( Vector, {
	SORT_LOWEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return a - b;
		},
		enumerable: true
	},
	SORT_HIGHEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return b - a;
		},
		enumerable: true
	},
	SORT_SMALLEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(a) - Math.abs(b);
		},
		enumerable: true
	},
	SORT_LARGEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(b) - Math.abs(a);
		},
		enumerable: true
	}
} );
// Vector static methods
Vector.isVector = function( vec ){
	var _return = false;
	if( vec instanceof Vector ) _return = true;
	return _return;
}
Vector.add = function( vecA, vecB ){
	var arr = [];
	const limit = Math.min( vecA.dim.length, vecB.dim.length );
	for( var i = 0; i < limit; i++ ){
		arr.push( vecA.dim[i] + vecB.dim[i] );
	}
	return new Vector( arr );
}
Vector.sub = function( vecA, vecB ){
	var arr = [];
	const limit = Math.min( vecA.dim.length, vecB.dim.length );
	for( var i = 0; i < limit; i++ ){
		arr.push( vecA.dim[i] - vecB.dim[i] );
	}
	return new Vector( arr );
}
Vector.dot  = function( vecA, vecB ){
	var ans = 0;
	const limit = Math.min( vecA.dim.length, vecB.dim.length );
	for( var i = 0; i < limit; i++ ){
		ans += (vecA.dim[i] * vecB.dim[i]);
	}
	return ans;
}
Vector.scale = function( vecA, scalar ){
	var arr = [];
	for( var i = 0; i < vecA.dim.length; i++ ){
		arr.push( vecA.dim[i] * scalar );
	}
	return new Vector( arr );
}
Vector.cartesianAngle = function( vector ){
	var _return = Number.NaN;
	const x = vector.dim[0];
	const y = vector.dim[1];
	if( typeof(x) === 'number' && typeof(y) === 'number' && !( x === 0 && y === 0 ) ){
		_return = Math.atan2( y, x );
		if( _return < 0 ){
			_return += (2 * Math.PI); //Normalise into [0, 2π).
		}
	}
	return _return;
}
function angleNorthClockwise( x, y ){
	return Math.atan2( x, y );
}
function angleEastAnti( x, y ){
	return Math.atan2( y, x );
}
Vector.angleBetween = function( vecA, vecB ){
	return Math.acos( Vector.dot( vecA, vecB ) / ( vecA.magnitude * vecB.magnitude ) );
}
Vector.normal = function( vecA, vecB ){
	var _return = -1;
	// Compass-bearing difference in degrees, wrapped into [0, 360); a positive
	// difference (clockwise) of less than a half-turn is a positive normal.
	var angle_difference = normalisePolarAngle( vecB.angleDegreesNorthClockwise - vecA.angleDegreesNorthClockwise );
	if( angle_difference < 180 ){
		_return = 1;
	}
	return _return;
}
Vector.cross = function( vecA, vecB ){
	//this?.logger?.log(`${vecA} ${vecB}`);
	var normal = Vector.normal( vecA, vecB );
	var angle = Vector.angleBetween( vecA, vecB );
	//this?.logger?.log( normal, angle );
	return new Vector( [ 0, 0, ( vecA.magnitude * vecB.magnitude * Math.sin( angle ) * normal ) ] );
};
Vector.slice = function( vector, start, end ){
	return new Vector( vector.dim.slice( start, end ) );
};
Vector.reduce = function( vector, dimensions ){
	return new Vector( vector.dim.slice( 0, dimensions ) );
};
Vector.pythagoreanDistance = function( vecA, vecB ){
	const x = vecB.x - vecA.x;
	const y = vecB.y - vecA.y;
	return Math.sqrt( x**2 + y**2 ); //Pythagorean identity
}
Vector.equal = function( vecA, vecB ){
	var _return = true;
	const limit = Math.min( vecA.length, vecB.length );
	for( var i = 0; i < limit; i++ ){
		if( vecA.dim[i] != vecB.dim[i] ){
			_return = false;
			i = limit;
		}
	}
	return _return;
}
Vector.assertEqual = function( vecA, vecB ){
	var _return = Vector.equal( vecA, vecB );
	var return_error = null;
	if( _return === false ){
		return_error = new Error( `vecA (${vecA}) is not equal to vecB (${vecB})` );
		throw return_error;
	}
	return _return;
}
Vector.originFromDimensions = function( dimensions = 1 ){
	var _return = new Vector( dimensions );
	return _return;
}
Vector.identityFromDimensions = function( dimensions = 1 ){
	var _return = new Vector( { dimensions: dimensions, defaultValue: 1 } );
	return _return;
}

// Generate static constants doesn't work
for( let i = 1; i <= 6; i++ ){
	const dimensions = i;
	const origin = [];
	const identity = [];
	for( let j = 0; j < dimensions; j++ ){
		origin.push( 0 );
		identity.push( 1 );
	}
	Object.defineProperty( Vector, `ORIGIN_ARRAY_${dimensions}D`, {
		get(){ return [ ...origin ]; }
	} );
	Object.defineProperty( Vector, `IDENTITY_ARRAY_${dimensions}D`, {
		get(){ return [ ...identity ]; }
	} );
	Object.defineProperty( Vector, `ORIGIN_VECTOR_${dimensions}D`, {
		get(){
			//this?.logger?.log( `Vector.ORIGIN_VECTOR_${dimensions}D:get` ); 
			assertGreaterThan( dimensions, 0 );
			assertLessThan( dimensions, 7 );
			var _return = Vector.originFromDimensions( dimensions );
			//this?.logger?.log( `Vector.ORIGIN_VECTOR_${dimensions}D:get returned ${_return}` );
			return _return;
		}
	} );
	Object.defineProperty( Vector, `IDENTITY_VECTOR_${dimensions}D`, {
		get(){
			//this?.logger?.log( `Vector.IDENTITY_VECTOR_${dimensions}D:get` ); 
			assertGreaterThan( dimensions, 0 );
			assertLessThan( dimensions, 7 );
			var _return = Vector.identityFromDimensions( dimensions );
			//this?.logger?.log( `Vector.IDENTITY_VECTOR_${dimensions}D:get returned ${_return}` );
			return _return;
		}
	} );
	//this?.logger?.log( `for ${dimensions}: ${Vector[`ORIGIN_ARRAY_${dimensions}D`]} ${Vector[`IDENTITY_ARRAY_${dimensions}D`]} ${Vector[`ORIGIN_VECTOR_${dimensions}D`]} ${Vector[`IDENTITY_VECTOR_${dimensions}D`]}`);
}
