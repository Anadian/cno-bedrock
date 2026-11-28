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
	const identity6 = Vector.IDENTITY_VECTOR_6D;
	identity6.scale( 5 );
	Vector.assertEqual( identity6, new Vector( [ 5, 5, 5, 5, 5, 5 ] ) );
	console.log( 'Vector.test.get Vector.IDENTITY_VECTOR_6D:', identity6 );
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

TestNS.test( 'statics:construction-and-factories', async function( t ){
	t.diagnostic( t.name );
	// Numeric dimension smart-constructor.
	const zero3 = Vector( 3 );
	AssertNS.deepStrictEqual( zero3.length, 3 );
	AssertNS.deepStrictEqual( zero3.toString(), '[ 0, 0, 0 ]' );
	// Options-object smart-constructor with a default value.
	const two2 = Vector( { dimensions: 2, defaultValue: 7 } );
	AssertNS.deepStrictEqual( two2.toString(), '[ 7, 7 ]' );
	// Variadic numbers.
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3 ) ).toString(), '[ 1, 2, 3 ]' );
	// Copy-constructor from another Vector.
	const copy = Vector( new Vector( 1, 2, 3, 4 ) );
	AssertNS.deepStrictEqual( copy.toString(), '[ 1, 2, 3, 4 ]' );
	// `isVector` distinguishes Vectors from other values.
	AssertNS.deepStrictEqual( Vector.isVector( new Vector( 1 ) ), true );
	AssertNS.deepStrictEqual( Vector.isVector( [ 1 ] ), false );
	AssertNS.deepStrictEqual( Vector.isVector( null ), false );
	// `originFromDimensions` and `identityFromDimensions`.
	AssertNS.deepStrictEqual( Vector.originFromDimensions( 3 ).toString(), '[ 0, 0, 0 ]' );
	AssertNS.deepStrictEqual( Vector.identityFromDimensions( 3 ).toString(), '[ 1, 1, 1 ]' );
} );
TestNS.test( 'statics:arithmetic', async function( t ){
	t.diagnostic( t.name );
	const a = new Vector( 1, 2, 3 );
	const b = new Vector( 4, 5, 6 );
	AssertNS.deepStrictEqual( Vector.add( a, b ).toString(), '[ 5, 7, 9 ]' );
	AssertNS.deepStrictEqual( Vector.sub( b, a ).toString(), '[ 3, 3, 3 ]' );
	AssertNS.deepStrictEqual( Vector.scale( a, 2 ).toString(), '[ 2, 4, 6 ]' );
	AssertNS.deepStrictEqual( Vector.dot( a, b ), 32 );
	// Mismatched dimensions truncate to the shorter length.
	AssertNS.deepStrictEqual( Vector.add( new Vector( 1, 2 ), new Vector( 3, 4, 5 ) ).toString(), '[ 4, 6 ]' );
	AssertNS.deepStrictEqual( Vector.dot( new Vector( 1, 2 ), new Vector( 3, 4, 5 ) ), 11 );
	// Prototype equivalents.
	const c = new Vector( 1, 2, 3 );
	c.sub( b );
	AssertNS.deepStrictEqual( c.toString(), '[ -3, -3, -3 ]' );
	const d = new Vector( 1, 2, 3 );
	AssertNS.deepStrictEqual( d.dot( b ), 32 );
} );
TestNS.test( 'statics:geometry', async function( t ){
	t.diagnostic( t.name );
	// Pythagorean distance.
	AssertNS.deepStrictEqual( Vector.pythagoreanDistance( new Vector( 0, 0 ), new Vector( 3, 4 ) ), 5 );
	// `equal` compares components.
	AssertNS.deepStrictEqual( Vector.equal( new Vector( 1, 2 ), new Vector( 1, 2 ) ), true );
	AssertNS.deepStrictEqual( Vector.equal( new Vector( 1, 2 ), new Vector( 1, 3 ) ), false );
	// `assertEqual` returns true on equality.
	AssertNS.deepStrictEqual( Vector.assertEqual( new Vector( 1, 2 ), new Vector( 1, 2 ) ), true );
	// ...and throws on inequality.
	AssertNS.throws( () => Vector.assertEqual( new Vector( 1, 2 ), new Vector( 1, 3 ) ), Error );
	// `angleBetween` of two perpendicular unit vectors is pi/2.
	AssertNS.deepStrictEqual( Vector.angleBetween( new Vector( 1, 0 ), new Vector( 0, 1 ) ), Math.PI / 2 );
	// `cross` produces the signed-area pseudo-vector.
	AssertNS.deepStrictEqual( Vector.cross( new Vector( 1, 0 ), new Vector( 0, 1 ) ).toString(), '[ 0, 0, -1 ]' );
	// `normal` returns the sign of the angle difference.
	AssertNS.deepStrictEqual( Vector.normal( new Vector( 1, 0 ), new Vector( 0, 1 ) ), -1 );
	AssertNS.deepStrictEqual( Vector.normal( new Vector( 0, 1 ), new Vector( 1, 0 ) ), 1 );
	// `slice` and `reduce`.
	AssertNS.deepStrictEqual( Vector.slice( new Vector( 1, 2, 3, 4 ), 1, 3 ).toString(), '[ 2, 3 ]' );
	AssertNS.deepStrictEqual( Vector.reduce( new Vector( 1, 2, 3, 4 ), 2 ).toString(), '[ 1, 2 ]' );
	// `cartesianAngle` for each quadrant.
	AssertNS.deepStrictEqual( Vector.cartesianAngle( new Vector( 1, 0 ) ), 0 );
	AssertNS.deepStrictEqual( Vector.cartesianAngle( new Vector( 0, 0 ) ), Number.NaN );
} );
TestNS.test( 'prototype:closestTo', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 1, 4, 9 ) ).closestTo( 5 ), 4 );
	AssertNS.deepStrictEqual( ( new Vector( 1, 4, 9 ) ).closestTo( 0 ), 1 );
	AssertNS.deepStrictEqual( ( new Vector( 1, 4, 9 ) ).closestTo( 8 ), 9 );
	AssertNS.deepStrictEqual( ( new Vector( [ 1 ] ) ).closestTo( 3 ), 1 );
} );
TestNS.test( 'prototype:sort-components', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 3, 1, 2 ) ).sortComponentsLowestFirst().toString(), '[ 1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, 1, 2 ) ).sortComponentsHighestFirst().toString(), '[ 3, 2, 1 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, -1, 2 ) ).sortComponentsSmallestFirst().toString(), '[ -1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, -1, 2 ) ).sortComponentsLargestFirst().toString(), '[ 3, 2, -1 ]' );
} );
TestNS.test( 'accessors:sorted', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 3, 1, 2 ) ).sortedLowestFirst.toString(), '[ 1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, 1, 2 ) ).sortedHighestFirst.toString(), '[ 3, 2, 1 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, -1, 2 ) ).sortedSmallestFirst.toString(), '[ -1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 3, -1, 2 ) ).sortedLargestFirst.toString(), '[ 3, 2, -1 ]' );
} );
TestNS.test( 'accessors:bounds', async function( t ){
	t.diagnostic( t.name );
	const v = new Vector( 3, 4, 0, 0, 2, 5 );
	AssertNS.deepStrictEqual( v.lowerBound, 3 );
	AssertNS.deepStrictEqual( v.upperBound, 4 );
	AssertNS.deepStrictEqual( v.lowest, 0 );
	AssertNS.deepStrictEqual( v.highest, 5 );
	AssertNS.deepStrictEqual( v.smallest, 0 );
	AssertNS.deepStrictEqual( v.largest, 5 );
	AssertNS.deepStrictEqual( v.dimensions, 6 );
	AssertNS.deepStrictEqual( v.dims, 6 );
	AssertNS.deepStrictEqual( v.array, v.dim );
} );
TestNS.test( 'accessors:measures', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 3, 4 ) ).radius, 5 );
	AssertNS.deepStrictEqual( ( new Vector( [ 5 ] ) ).radius, 5 );
	AssertNS.deepStrictEqual( ( new Vector( 3, 4 ) ).magnitude, 5 );
	AssertNS.deepStrictEqual( ( new Vector( 3, 4, 12 ) ).magnitude, 13 );
	AssertNS.deepStrictEqual( ( new Vector( 2, 3 ) ).area, 6 );
	AssertNS.deepStrictEqual( ( new Vector( 2, 3, 4, 5 ) ).area, 20 );
	AssertNS.deepStrictEqual( ( new Vector( 2, 3 ) ).volume, Number.NaN );
	AssertNS.deepStrictEqual( ( new Vector( 2, 3, 4 ) ).volume, 24 );
	AssertNS.deepStrictEqual( ( new Vector( 2, 3, 4, 5, 6, 7 ) ).volume, 210 );
	// `m` aliases magnitude, with its setter.
	const m = new Vector( 3, 4 );
	AssertNS.deepStrictEqual( m.m, 5 );
	m.m = 10;
	AssertNS.deepStrictEqual( Math.round( m.magnitude ), 10 );
} );
TestNS.test( 'accessors:centre', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 2, 4 ) ).centre.toString(), '[ 1, 2 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 2, 4, 6 ) ).centre.toString(), '[ 1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 1, 1, 0, 0 ) ).centre.toString(), '[ 1, 1 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 1, 1, 1, 2, 2, 2 ) ).centre.toString(), '[ 2, 2, 2 ]' );
	// Setter branches.
	const c2 = new Vector( 1, 1 );
	c2.centre = new Vector( 2, 4 );
	AssertNS.deepStrictEqual( c2.toString(), '[ 4, 8 ]' );
	const c3 = new Vector( 1, 1, 1 );
	c3.centre = new Vector( 2, 4, 6 );
	AssertNS.deepStrictEqual( c3.toString(), '[ 4, 8, 12 ]' );
	const c4 = new Vector( 1, 1, 0, 0 );
	c4.centre = new Vector( 3, 5 );
	AssertNS.deepStrictEqual( c4.x, 3 );
	AssertNS.deepStrictEqual( c4.y, 5 );
	const c6 = new Vector( 1, 1, 1, 2, 2, 2 );
	c6.centre = new Vector( 3, 5, 7 );
	AssertNS.deepStrictEqual( c6.x, 2 );
	AssertNS.deepStrictEqual( c6.z, 6 );
} );
TestNS.test( 'accessors:representations', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).rect, { x: 1, y: 2, w: 3, h: 4 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4, 5, 6 ) ).prism, { x: 1, y: 2, z: 3, w: 4, h: 5, d: 6 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2 ) ).xy, { x: 1, y: 2 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3 ) ).xyz, { x: 1, y: 2, z: 3 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3 ) ).rgb, { r: 1, g: 2, b: 3 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).rgba, { r: 1, g: 2, b: 3, a: 4 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3 ) ).origin, { x: 1, y: 2, z: 3 } );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2 ) ).origin, { x: 1, y: 2 } );
	// `line` composes origin and offset.
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4, 5, 6 ) ).line, { start: { x: 1, y: 2, z: 3 }, end: { x: 4, y: 5, d: 6 } } );
	// `euclidian` exposes magnitude and angle.
	const euc = ( new Vector( 3, 4 ) ).euclidian;
	AssertNS.deepStrictEqual( euc.magnitude, 5 );
	AssertNS.deepStrictEqual( Math.round( euc.direction * 1000 ) / 1000, 0.927 );
} );
TestNS.test( 'accessors:representations-setters', async function( t ){
	t.diagnostic( t.name );
	const rect = new Vector( 1, 2, 3, 4 );
	rect.rect = { x: 5, y: 6, w: 7, h: 8 };
	AssertNS.deepStrictEqual( rect.toString(), '[ 5, 6, 7, 8 ]' );
	const prism = new Vector( 1, 2, 3, 4, 5, 6 );
	prism.prism = { x: 7, y: 8, z: 9, w: 10, h: 11, d: 12 };
	AssertNS.deepStrictEqual( prism.toString(), '[ 7, 8, 9, 10, 11, 12 ]' );
	const xy = new Vector( 1, 2 );
	xy.xy = { x: 3, y: 4 };
	AssertNS.deepStrictEqual( xy.toString(), '[ 3, 4 ]' );
	const xyz = new Vector( 1, 2, 3 );
	xyz.xyz = { x: 4, y: 5, z: 6 };
	AssertNS.deepStrictEqual( xyz.toString(), '[ 4, 5, 6 ]' );
	const rgb = new Vector( 1, 2, 3 );
	rgb.rgb = { r: 4, g: 5, b: 6 };
	AssertNS.deepStrictEqual( rgb.toString(), '[ 4, 5, 6 ]' );
	const rgba = new Vector( 1, 2, 3, 4 );
	rgba.rgba = { r: 5, g: 6, b: 7, a: 8 };
	AssertNS.deepStrictEqual( rgba.toString(), '[ 5, 6, 7, 8 ]' );
	const origin3 = new Vector( 1, 2, 3 );
	origin3.origin = { x: 4, y: 5, z: 6 };
	AssertNS.deepStrictEqual( origin3.toString(), '[ 4, 5, 6 ]' );
	const origin2 = new Vector( 1, 2 );
	origin2.origin = { x: 3, y: 4 };
	AssertNS.deepStrictEqual( origin2.toString(), '[ 3, 4 ]' );
	// `offset` and `line` setters.
	const off4 = new Vector( 1, 2, 3, 4 );
	off4.offset = { x: 5, y: 6 };
	AssertNS.deepStrictEqual( off4.toString(), '[ 1, 2, 5, 6 ]' );
	const off6 = new Vector( 1, 2, 3, 4, 5, 6 );
	off6.offset = { x: 7, y: 8, z: 9 };
	AssertNS.deepStrictEqual( off6.toString(), '[ 1, 2, 3, 7, 8, 9 ]' );
	const line6 = new Vector( 1, 2, 3, 4, 5, 6 );
	line6.line = { start: { x: 9, y: 8, z: 7 }, end: { x: 6, y: 5, d: 4 } };
	AssertNS.deepStrictEqual( line6.toString(), '[ 9, 8, 7, 6, 5, 4 ]' );
} );
TestNS.test( 'accessors:array-aliases', async function( t ){
	t.diagnostic( t.name );
	const v = new Vector( 1, 2, 3, 4 );
	// `array2d`/`array3d`/`array4d` getters.
	AssertNS.deepStrictEqual( v.array2d, [ 1, 2 ] );
	AssertNS.deepStrictEqual( v.array3d, [ 1, 2, 3 ] );
	AssertNS.deepStrictEqual( v.array4d, [ 1, 2, 3, 4 ] );
	// Setters cascade (`array4d` -> `array3d` -> `array2d`).
	v.array4d = [ 5, 6, 7, 8 ];
	AssertNS.deepStrictEqual( v.array4d, [ 5, 6, 7, 8 ] );
	v.array3d = [ 9, 10, 11 ];
	AssertNS.deepStrictEqual( v.array3d, [ 9, 10, 11 ] );
	v.array2d = [ 12, 13 ];
	AssertNS.deepStrictEqual( v.array2d, [ 12, 13 ] );
	// `vec2d`/`vec3d`/`vec4d` getters build sub-vectors.
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).vec2d.toString(), '[ 1, 2 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).vec3d.toString(), '[ 1, 2, 3 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).vec4d.toString(), '[ 1, 2, 3, 4 ]' );
	AssertNS.deepStrictEqual( ( new Vector( 1, 2, 3, 4 ) ).vec4d.toString( true ), '[1,2,3,4]' );
} );
TestNS.test( 'accessors:component-aliases', async function( t ){
	t.diagnostic( t.name );
	const v = new Vector( 1, 2, 3, 4 );
	AssertNS.deepStrictEqual( v.g, 2 );
	v.g = 20;
	AssertNS.deepStrictEqual( v.y, 20 );
	AssertNS.deepStrictEqual( v.b, 3 );
	v.b = 30;
	AssertNS.deepStrictEqual( v.z, 30 );
	AssertNS.deepStrictEqual( v.start, 1 );
	v.start = 10;
	AssertNS.deepStrictEqual( v.x, 10 );
	AssertNS.deepStrictEqual( v.end, 20 );
	v.end = 40;
	AssertNS.deepStrictEqual( v.y, 40 );
	// `w`, `h`, `d`, `t` aliases. On a 4-dimensional vector `w`/`h` are the rect
	// width/height aliases (z/t) and, having no sixth component, `d` falls back to
	// `direction`; on 5+ dimensional vectors they address components 3, 4 and 5.
	v.w = 5;
	AssertNS.deepStrictEqual( v.z, 5 );
	v.h = 6;
	AssertNS.deepStrictEqual( v.t, 6 );
	v.d = 7;
	AssertNS.deepStrictEqual( Math.round( v.direction ), 7 );
	const v6 = new Vector( 1, 2, 3, 4, 5, 6 );
	v6.w = 9;
	AssertNS.deepStrictEqual( v6.t, 9 );
	AssertNS.deepStrictEqual( v6.w, 9 );
	v6.h = 10;
	AssertNS.deepStrictEqual( v6.dim[4], 10 );
	v6.d = 11;
	AssertNS.deepStrictEqual( v6.dim[5], 11 );
} );
TestNS.test( 'accessors:angles', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( ( new Vector( 1, 1 ) ).innerAngle, Math.atan2( 1, 1 ) );
	AssertNS.deepStrictEqual( ( new Vector( 1, 0 ) ).angleRadiansEastAnti, 0 );
	AssertNS.deepStrictEqual( ( new Vector( 0, 1 ) ).angleRadiansNorthClockwise, 0 );
	AssertNS.deepStrictEqual( ( new Vector( 1, 1 ) ).angleDegreesEastAnti, Math.atan2( 1, 1 ) * ( 180 / Math.PI ) );
	AssertNS.deepStrictEqual( ( new Vector( 1, 1 ) ).angleDegreesNorthClockwise, Math.atan2( 1, 1 ) * ( 180 / Math.PI ) );
	// Setters round-trip through the angle accessors.
	const a = new Vector( 1, 0 );
	a.angleRadiansEastAnti = Math.PI / 2;
	AssertNS.deepStrictEqual( Math.round( a.x ), 0 );
	AssertNS.deepStrictEqual( Math.round( a.y ), 1 );
	const b = new Vector( 1, 1 );
	b.angleDegreesEastAnti = 0;
	AssertNS.deepStrictEqual( Math.round( b.angleDegreesEastAnti ), 0 );
	const c = new Vector( 1, 1 );
	c.angleDegreesNorthClockwise = 0;
	AssertNS.deepStrictEqual( Math.round( c.angleDegreesNorthClockwise ), 0 );
	const d = new Vector( 1, 1 );
	d.direction = 90;
	AssertNS.deepStrictEqual( Math.round( d.angleDegreesNorthClockwise ), 90 );
	const e = new Vector( 1, 1 );
	e.innerAngle = Math.PI / 4;
	AssertNS.deepStrictEqual( Math.round( e.angleRadiansEastAnti * 1000 ) / 1000, Math.round( ( Math.PI / 4 ) * 1000 ) / 1000 );
} );
TestNS.test( 'accessors:set-get-roundtrip', async function( t ){
	t.diagnostic( t.name );
	const properties = [ 'x', 'y', 'z', 't', 'w', 'h', 'radius', 'magnitude', 'g', 'b', 'start', 'end', 'm' ];
	const vecs = [
		new Vector( 1, 2, 3, 4, 5, 6 ),
		new Vector( 1, 2, 3, 4 ),
		new Vector( 1, 2, 3 ),
		new Vector( 1, 2 )
	];
	for( const vec of vecs ){
		for( const property of properties ){
			t.diagnostic( `${t.name}:${vec.length}:${property}` );
			const new_val = 5;
			vec[property] = new_val;
			AssertNS.deepStrictEqual( Math.round( vec[property] ), Math.round( new_val ) );
		}
	}
} );
TestNS.test( 'compass-enum-and-unit-vectors', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.NORTHWEST, -3 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.NORTH, -2 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.NORTHEAST, -1 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.EAST, 0 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.SOUTHEAST, 1 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.SOUTH, 2 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.SOUTHWEST, 3 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.WEST, 4 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.Y_POSITIVE, -2 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.X_POSITIVE, 0 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.Y_NEGATIVE, 2 );
	AssertNS.deepStrictEqual( Vector.COMPASS_ENUM.X_NEGATIVE, 4 );
	// Every compass direction has a corresponding unit vector.
	for( const name of [ 'NORTHWEST', 'NORTH', 'NORTHEAST', 'EAST', 'SOUTHEAST', 'SOUTH', 'SOUTHWEST', 'WEST' ] ){
		t.diagnostic( `${t.name}:${name}` );
		const unit = Vector.COMPASS_UNIT_VECTORS[name];
		AssertNS.deepStrictEqual( unit.length, 2 );
		AssertNS.deepStrictEqual( Math.round( unit.magnitude * 1000 ) / 1000, 1 );
	}
} );
TestNS.test( 'generated-dimension-constants', async function( t ){
	t.diagnostic( t.name );
	for( let i = 1; i <= 6; i++ ){
		t.diagnostic( `${t.name}:${i}D` );
		AssertNS.deepStrictEqual( Vector[`ORIGIN_ARRAY_${i}D`].length, i );
		AssertNS.deepStrictEqual( Vector[`ORIGIN_ARRAY_${i}D`].every( ( v ) => v === 0 ), true );
		AssertNS.deepStrictEqual( Vector[`IDENTITY_ARRAY_${i}D`].length, i );
		AssertNS.deepStrictEqual( Vector[`IDENTITY_ARRAY_${i}D`].every( ( v ) => v === 1 ), true );
		AssertNS.deepStrictEqual( Vector[`ORIGIN_VECTOR_${i}D`].length, i );
		AssertNS.deepStrictEqual( Vector[`ORIGIN_VECTOR_${i}D`].every( ( v ) => v === 0 ), true );
		AssertNS.deepStrictEqual( Vector[`IDENTITY_VECTOR_${i}D`].length, i );
		AssertNS.deepStrictEqual( Vector[`IDENTITY_VECTOR_${i}D`].every( ( v ) => v === 1 ), true );
	}
} );
TestNS.test( 'static-constants', async function( t ){
	t.diagnostic( t.name );
	AssertNS.deepStrictEqual( Vector.PI, 3.14159265358979323 );
	AssertNS.deepStrictEqual( typeof( Vector.SORT_LOWEST_FIRST_FUNCTION ), 'function' );
	AssertNS.deepStrictEqual( typeof( Vector.SORT_HIGHEST_FIRST_FUNCTION ), 'function' );
	AssertNS.deepStrictEqual( typeof( Vector.SORT_SMALLEST_FIRST_FUNCTION ), 'function' );
	AssertNS.deepStrictEqual( typeof( Vector.SORT_LARGEST_FIRST_FUNCTION ), 'function' );
} );

// cno-vector.test.js EOF
