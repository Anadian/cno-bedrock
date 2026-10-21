#!/usr/bin/env node
/**
# [cno-timed-cache-map.test.js](src/cno-timed-cache-map.test.js)
> Tests for [cno-timed-cache-map](src/cno-timed-cache-map.js).

Author: Anadian

Code license: MIT
```
	Copyright 2026 Anadian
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
	import { deepStrictEqual } from './cno-assert.js';
	import TestNS from './cno-test-matrix.js';
	import TimedCacheMap from './cno-timed-cache-map.js';
	//## Standard
	import { format } from 'node:util';
	//## External

//# Constants
const FILENAME = 'cno-timed-cache-map.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'usage-test', function( t ){
	const log_function = function(){
		const args_array = Array.from( arguments );
		const message_string = format.apply( null, args_array );
		t.diagnostic( message_string );
	};
	var tcm = new TimedCacheMap( {
		logFunction: log_function
	} );
	tcm.set( 'a', 1 );
	log_function( 'tcm.get: %d', tcm.get( 'a', ) );
	log_function( 'tcm: %s', tcm.insp( { showHidden: true } ) );
	log_function( tcm.size );
	log_function( "%o", TimedCacheMap.prototype );
} );
TestNS.test( 'constructor', async function( t ){
	// Callable with and without `new`.
	deepStrictEqual( TimedCacheMap() instanceof TimedCacheMap, true );
	deepStrictEqual( new TimedCacheMap( {} ) instanceof TimedCacheMap, true );
	// The `Map` interface is delegated to the wrapped map.
	var tcm = new TimedCacheMap( {} );
	deepStrictEqual( tcm.size, 0 );
	deepStrictEqual( tcm.has( 'x' ), false );
	tcm.set( 'x', 42 );
	deepStrictEqual( tcm.has( 'x' ), true );
	deepStrictEqual( tcm.size, 1 );
	deepStrictEqual( tcm.get( 'x' ), 42 );
	deepStrictEqual( [ ...tcm.keys() ], [ 'x' ] );
	deepStrictEqual( [ ...tcm.values() ], [ 42 ] );
	deepStrictEqual( [ ...tcm.entries() ], [ [ 'x', 42 ] ] );
	// Iteration and `forEach` work as they would on a `Map`.
	var seen = [];
	tcm.forEach( ( value, key ) => seen.push( [ key, value ] ) );
	deepStrictEqual( seen, [ [ 'x', 42 ] ] );
	// `delete` and `clear` work.
	deepStrictEqual( tcm.delete( 'x' ), true );
	deepStrictEqual( tcm.has( 'x' ), false );
	tcm.set( 'y', 1 );
	tcm.clear();
	deepStrictEqual( tcm.size, 0 );
} );
TestNS.test( 'timestamps', async function( t ){
	var tcm = new TimedCacheMap( {} );
	deepStrictEqual( typeof( tcm.updated ), 'string' );
	deepStrictEqual( typeof( tcm.accessed ), 'string' );
	var initial_updated = tcm.updated;
	var initial_accessed = tcm.accessed;
	// Setting a value updates `updated`.
	await new Promise( ( resolve ) => setTimeout( resolve, 2 ) );
	tcm.set( 'a', 1 );
	deepStrictEqual( tcm.updated !== initial_updated, true );
	deepStrictEqual( tcm.accessed, initial_accessed );
	// Getting a defined value updates `accessed`.
	var before_get_accessed = tcm.accessed;
	await new Promise( ( resolve ) => setTimeout( resolve, 2 ) );
	tcm.get( 'a' );
	deepStrictEqual( tcm.accessed !== before_get_accessed, true );
	// Getting an undefined key leaves `accessed` untouched.
	var before_miss_accessed = tcm.accessed;
	tcm.get( 'does-not-exist' );
	deepStrictEqual( tcm.accessed, before_miss_accessed );
	// `get` and `set` are the time-tracking versions, not the raw `Map` ones.
	deepStrictEqual( tcm.get, TimedCacheMap.prototype.get );
	deepStrictEqual( tcm.set, TimedCacheMap.prototype.set );
} );

// cno-timed-cache-map.test.js EOF

