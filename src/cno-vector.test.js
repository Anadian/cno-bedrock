#!/usr/bin/env node
/**
# [cno-vector.test.js](src/cno-vector.test.js)
> Tests for [`cno-vector`](src/cno-vector.js).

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
	import TestNS from './cno-test-matrix.js';
	import AssertNS from './cno-assert.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-vector.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'original', function( t ){
	var vecArr = Vector( [1, 2] );
	var vecRect = Vector( { x: 3, y: 4, w: 5, h: 6 } );
	var vecRGBA = Vector( { r: 7, g: 8, b: 9, a: 10 } );
	var vecArg = Vector( 11, 12, 13, 14 );
	console.log( vecArr.x, vecRect.g, vecRGBA.z, vecArg.t, vecArg.dimensions);
	vecArr.dim[2] = 15;
	vecRect.r = 16;
	vecRGBA.w = 17;
	console.log( `vecArr: %s vecRect: ${vecRect} vecRGBA: ${vecRGBA.toString( true )} vecArg:`, vecArr, vecArg );
	vecArr.add( vecRect );
	vecRect.sub( vecRGBA );
	vecRGBA.scale( 4 );
	console.log( `${vecArr} ${vecRect} ${vecRGBA} ${vecArg}` );
	console.log( vecArr.magnitude, vecRect.innerAngle, vecRGBA.angle, vecArg.euclidian );
	console.log( Vector.cross( Vector([vecArr.x, vecArr.y]), Vector([vecRGBA.x, vecRGBA.y]) ) );

	//Pythagorean Thereom
	var vecA = new Vector( [ 3, 5 ] );
	var vecB = new Vector( [ 8, 4 ] );
	var res1 = Vector.pythagoreanDistance( vecA, vecB );
	var res2 = Vector.sub( vecB, vecA ).radius;
	console.log( '%d %d', res1, res2 );

	//Sorting tests
	var vecSort = Vector( [ 1, 2, -3, 40, -50, 0, Number.NEGATIVE_INFINITY, Vector.PI, Number.EPSILON, Number.POSITIVE_INFINITY, 60, Number.MAX_VALUE, Number.MIN_VALUE, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, Number.NAN ] );
	console.log( `Unsorted: ${vecSort}\nLowestFirst: ${vecSort.sortComponentsLowestFirst()}\nHighestFirst: ${vecSort.sortComponentsHighestFirst()}\nSmallestFirst: ${vecSort.sortComponentsSmallestFirst()}\nLargestFirst: ${vecSort.sortComponentsLargestFirst()}` );
} );
TestNS.test( 'new', async function( t ){
	//var tm = new TestMatrix( { testContext: t } );
	var vec6d = new Vector( 1, 2, 3, 4, 5, 6 );
	AssertNS.deepStrictEqual( vec6d.length, 6 );
	AssertNS.deepStrictEqual( vec6d.x, 1 );
	AssertNS.deepStrictEqual( vec6d.y, 2 );
	AssertNS.deepStrictEqual( vec6d.z, 3 );
	AssertNS.deepStrictEqual( vec6d.t, 4 );
	AssertNS.deepStrictEqual( vec6d.w, 4 );
	AssertNS.deepStrictEqual( vec6d.h, 5 );
	AssertNS.deepStrictEqual( vec6d.d, 6 );
	AssertNS.deepStrictEqual( vec6d.array2d, [ 1, 2 ] );
	AssertNS.deepStrictEqual( vec6d.array3d, [ 1, 2, 3 ] );
	AssertNS.deepStrictEqual( vec6d.array4d, [ 1, 2, 3, 4 ] );
	AssertNS.deepStrictEqual( vec6d.vec2d.toString(), '[ 1, 2 ]' );
	AssertNS.deepStrictEqual( vec6d.vec3d.toString( true ), '[1,2,3]' );
	AssertNS.deepStrictEqual( vec6d.vec4d.toString(), '[ 1, 2, 3, 4 ]' );
	vec6d.add( vec6d );
	AssertNS.deepStrictEqual( vec6d.a, 8 );
	vec6d.w = 9;
	AssertNS.deepStrictEqual( vec6d.w, 9 );
	AssertNS.deepStrictEqual( vec6d.h, 10 );
	vec6d.h = 11;
	AssertNS.deepStrictEqual( vec6d.h, 11 );
	AssertNS.deepStrictEqual( vec6d.d, 12 );
	vec6d.d = 13;
	AssertNS.deepStrictEqual( vec6d.d, 13 );
	AssertNS.deepStrictEqual( vec6d.radius, ((vec6d.x**2) + (vec6d.y**2))**(1/2) );
	vec6d.radius = 4;
	console.error( vec6d );
	//AssertNS.deepStrictEqual( vec6d.x, Math.sqrt( 8 ) );
	//vec6d.scale( vec6d.y ); // *= 4
} );
TestNS.test( 'set-get', async function( t ){
	var test_function = function( object, property ){
		var new_val = Math.floor( Math.random() * 20 );
		object[property] = new_val;
		try{
			AssertNS.deepStrictEqual( Math.round( object[property] ), Math.round( new_val ) );
		} catch( error ){
			console.error( `For '${property}': ${new_val} threw error: ${error}` );
			throw error;
		}
	};
	console.log( 'NORTHEAST: ', Vector.COMPASS_UNIT_VECTORS.NORTHEAST );
	Vector.COMPASS_UNIT_VECTORS.NORTHEAST.dim[0] = -5;
	console.log( 'NORTHEAST: ', Vector.COMPASS_UNIT_VECTORS.NORTHEAST );
	console.log( 'IDENTITY4D: ', Vector.IDENTITY_VECTOR_4D );
	console.log( 'IDENTITY6D: ', Vector.IDENTITY_VECTOR_6D );
	var vecs = [
		Vector.COMPASS_UNIT_VECTORS.NORTHEAST,
		Vector.IDENTITY_VECTOR_4D,
		Vector.IDENTITY_VECTOR_6D
	];
	const properties = [
		'x', 'y', 'z', 't', 'w', 'h', 'radius', 'magnitude', 'g', 'b', 'start', 'end', 'm'
	];
	for( const vec of vecs ){
		for( const property of properties ){
			test_function( vec, property );
		}
	}
} );
TestNS.test( 'get', async function( t ){
	console.log( 'Vector.test.get NORTHEAST: ', Vector.COMPASS_UNIT_VECTORS.NORTHEAST );
	console.log( 'Vector.test.get IDENTITY4D: ', Vector.IDENTITY_VECTOR_4D );
	Vector.assertEqual( Vector.IDENTITY_VECTOR_4D, new Vector( [ 1, 1, 1, 1 ] ) );
	console.log( 'Vector.test.get IDENTITY6D: ', Vector.IDENTITY_VECTOR_6D );
	Vector.assertEqual( Vector.IDENTITY_VECTOR_6D, new Vector( [ 1, 1, 1, 1, 1, 1 ] ) );
	var return_error;
	var get_function = function( object, property ){
		return object[property];
	};
	var set_function = function( object, property, value ){
		object[property] = value;
	};
	var test_function = function( object, property, value ){
		AssertNS.deepStrictEqual( Math.round( object[property] ), Math.round( value ) );
	};
	/*var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'get-function', func: get_function } );*/
	var vecs = [
		Vector.COMPASS_UNIT_VECTORS.NORTHEAST.vec2d,
		Vector.IDENTITY_VECTOR_4D,
		Vector.IDENTITY_VECTOR_6D
	];
	console.log( 'Vector.test.get Vector.COMPASS_ENUM.NORTHEAST:', Vector.COMPASS_ENUM.NORTHEAST );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.NORTHEAST, -1 );
	Vector.IDENTITY_VECTOR_6D.scale( 5 )
	Vector.assertEqual( Vector.IDENTITY_VECTOR_6D, new Vector( [ 5, 5, 5, 5, 5, 5 ] ) );
	console.log( 'Vector.test.get Vector.IDENTITY_VECTOR_6D:', Vector.IDENTITY_VECTOR_6D);
	for( const vec of vecs ){
		console.log( 'Pre-r: ', vec );
		set_function( vec, 'r', 1 );
		test_function( vec, 'r', 1 );
		console.log( `Pre-a: ${vec}` );
		set_function( vec, 'a', 1 );
		test_function( vec, 'a', 1 );
		console.log( `Before ${vec} direction ${vec.direction}` );
		set_function( vec, 'd', 1 );
		console.log( `After ${vec} direction ${vec.direction}` );
		try{
			test_function( vec, 'd', 1 );
		} catch(error){
			return_error = new Error(`for ${vec}: test_function: threw an error: ${error}`);
			return_error.cause = error;
			throw return_error;
		}
		get_function( vec, 'cartesianAngle' );
	}
	var vec2 = Vector.COMPASS_UNIT_VECTORS.NORTHEAST.vec2d;
	// Dont remember what dse was meant to stand for
	test_function( vec2, 'area', 1 );
	test_function( vec2, 'volume', Number.NaN );
	Vector.equal( vec2.centre, Vector.scale( vec2, 0.5 ) );
} );

// cno-vector.test.js EOF
