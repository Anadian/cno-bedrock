#!/usr/bin/env node
/**
# [cno-files.test.js](src/cno-files.test.js)
> Tests for [`cno-files`](src/cno-files.js).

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
	import defaultExport from './cno-files.js';
	import * as namespaceExport from './cno-files.js';
	import TestNS from './cno-test-matrix.js';
	import AssertNS from './cno-assert.js';
	import { inspThis } from './cno-utility.js';
	import { returnTrue } from './cno-noop.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-files.test.js';

//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'getHJSONFromPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getHJSONFromPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getHJSONFromPath } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'read-error', success: false, args: [ 'fake-file.tmp' ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'parse-error', success: false, args: [ 'CHANGELOG.md' ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'package.json', success: true, promise: true, args: [ 'package.json' ], expected: returnTrue } );
	await tm.run();
} );
TestNS.test( 'getHJSONFromObject', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getHJSONFromObject } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getHJSONFromObject } );
	tm.addCondition( { name: 'parse-error', skip: true, debug: true, success: false, args: [ undefined ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'success', debug: true, success: true, promise: true, args: [ { a: true } ], expected: returnTrue } );
	await tm.run( { logFunction: console.error } );
} );
TestNS.test( 'getDirentArrayFromDirectoryPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getDirentArrayFromDirectoryPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getDirentArrayFromDirectoryPath } );
	tm.addCondition( { name: 'read-error', debug: true, success: false, args: [ 'fake-directory' ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'success', debug: true, success: true, promise: true, args: [ '.' ], expected: returnTrue } );
	await tm.run();
} );
TestNS.test( 'TreeItem', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.TreeItem } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.TreeItem } );
	tm.addCondition( { name: 'success-from-path', debug: true, success: true, args: [ '..' ], expected: returnTrue } );
	await tm.run();
} );
TestNS.test( 'TreeItem.createFromDirectory', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.TreeItem.createFromDirectory } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.TreeItem.createFromDirectory } );
	tm.addCondition( { name: 'success-from-path', debug: true, success: true, promise: true, args: [ '..' ], expected: ( value ) => { console.log('%o', value ); return true; } } );
	await tm.run();
} );

// cno-files.test.js EOF

