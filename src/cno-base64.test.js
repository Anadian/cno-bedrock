#!/usr/bin/env node
/**
# [cno-base64.test.js](src/cno-base64.test.js)
> Primary tests for `cno-base64`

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
	import DefaultExport from './cno-base64.js';
	import * as NamespaceExport from './cno-base64.js';
	import { getBase64FromBuffer, getBufferFromBase64 } from './cno-base64.js';
	import TestNS from './cno-test-matrix.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-base64.test.js';
const LOREM_BUFFER = Buffer.from( "Lorem ipsum dolor sit amet biam. ~~~\u00ff\u00ff" );
//## Errors

//# Global Variables
/**## Functions*/

TestNS.test( 'getBase64FromBuffer:throws', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBase64FromBuffer } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBase64FromBuffer } );
	tm.addFunction( { name: 'namedExport', func: getBase64FromBuffer } );
	var conditions = {
		input_buffer_type: {
			args: [
				true
			],
			expected: {
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		},
		input_buffer_null: {
			args: [
				null
			],
			expected: {
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		},
		input_options_type: {
			args: [
				Buffer.from( [ 0 ] ),
				true
			],
			expected: {
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		}
	};
	tm.addOldConditions( conditions );
	await tm.run();
} );
TestNS.test( 'getBase64FromBuffer:returns', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBase64FromBuffer } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBase64FromBuffer } );
	tm.addFunction( { name: 'namedExport', func: getBase64FromBuffer } );
	var conditions = {
		input_buffer_default: {
			args: [
				LOREM_BUFFER
			],
			expected: 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5-w7_Dvw'
		},
		input_options_noop: {
			args: [
				LOREM_BUFFER,
				{
					noop: true
				}
			],
			expected: ''
		},
		input_options_noDefaults: {
			args: [
				LOREM_BUFFER,
				{
					noDefaults: true
				}
			],
			expected: 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5+w7/Dvw'
		}
	};
	var url_safe = false;
	var padding = false;
	var prefix = false;
	var expected = '';
	for( var i = 1; i <= 2**3; i++ ){
		url_safe = !url_safe;
		if( ( i % 2 ) === 0 ){
			padding = !padding;
		}
		if( ( i % 4 ) === 0 ){
			prefix = !prefix;
		}
		if( url_safe ){
			expected = 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5-w7_Dvw';
		} else{
			expected = 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5+w7/Dvw';
		}
		if( padding ){
			expected += '==';
		}
		if( prefix ){
			if( url_safe && padding ){
				expected = 'U'+expected;
			} else if( url_safe ){
				expected = 'u'+expected;
			} else if( padding ){
				expected = 'M'+expected;
			} else{
				expected = 'm'+expected;
			} 
		}
		conditions['option_set_'+i] = {
			args: [
				LOREM_BUFFER,
				{
					urlSafe: url_safe,
					padding: padding,
					prefix: prefix
				}
			],
			expected: expected
		};
	} //for i
	tm.addOldConditions( conditions );
	await tm.run();
} );
TestNS.test( 'getBufferFromBase64:throws', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBufferFromBase64 } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBufferFromBase64 } );
	tm.addFunction( { name: 'namedExport', func: getBufferFromBase64 } );
	var conditions = {
		input_string_type: {
			args: [
				true
			],
			expected: {
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		},
		input_string_empty: {
			args: [
				''
			],
			expected: {
				instanceOf: Error,
				code: 'ERR_INVALID_ARG_VALUE'
			}
		},
		input_options_type: {
			args: [
				'Unimportant.',
				true
			],
			expected: {
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		}
	};
	tm.addOldConditions( conditions );
	await tm.run();
} );
TestNS.test( 'getBufferFromBase64:returns', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBufferFromBase64 } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBufferFromBase64 } );
	tm.addFunction( { name: 'namedExport', func: getBufferFromBase64 } );
	var conditions = {
		input_string_default: {
			args: [
				'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5-w7_Dvw'
			],
			expected: LOREM_BUFFER
		},
		input_options_noOptions: {
			args: [
				'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5-w7_Dvw',
				{
					noop: true,
					noDefaults: true
				}
			],
			expected: null
		}
	};
	var url_safe = false;
	var prefix = false;
	var input_string = '';
	for( var i = 1; i <= 2**2; i++ ){
		url_safe = !url_safe;
		if( ( i % 2 ) === 0 ){
			prefix = !prefix;
		}
		if( url_safe ){
			input_string = 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5-w7_Dvw';
		} else{
			input_string = 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQgYmlhbS4gfn5+w7/Dvw';
		}
		if( prefix ){
			if( url_safe ){
				input_string = 'u'+input_string;
			} else{
				input_string = 'm'+input_string;
			} 
		}
		conditions['option_set_'+i] = {
			args: [
				input_string,
				{
					prefix: prefix
				}
			],
			expected: LOREM_BUFFER
		};
	} //for i
	tm.addOldConditions( conditions );
	await tm.run();
} );

// cno-base64.test.js EOF

