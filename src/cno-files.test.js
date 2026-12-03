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
	import { getSHA256FromString, getBase16FromBuffer, getBase64FromBuffer } from './cno-bytes.js';
	//## Standard
	import FSNS from 'node:fs/promises';
	import PathNS from 'node:path';
	import OSNS from 'node:os';
	import URLNS from 'node:url';
	//## External

//# Constants
const FILENAME = 'cno-files.test.js';
/**## Fixture
> A freshly-created temporary directory tree with known contents, used to exercise the tree-processing functionality deterministically. The sizes are the lengths of the strings written to each file, all of which are well under any filesystem's minimum allocation unit, so the *apparent* sizes reported by `stat` match them exactly.
```
<root>/
├── a.txt            4 bytes
├── b.txt            8 bytes
├── link.txt         symlink to a.txt
├── empty/           empty directory
└── sub/
    ├── c.bin        12 bytes
    └── nested/
        └── d.txt    1 byte
```
*/
const FIXTURE = {
	/** The absolute path of the fixture root; set by `createFixture`. */
	path: null,
	/** The `Dirent`-independent expected apparent sizes, in bytes, of each leaf file. */
	sizes: {
		'a.txt': 4,
		'b.txt': 8,
		'c.bin': 12,
		'd.txt': 1
	},
	/** The upper bound, in bytes, used for directory inode sizes across platforms. */
	directorySizeUpperBound: 4096
};
/**
### createFixture
> Creates the temporary fixture tree described by [FIXTURE](#fixture) and returns its absolute path.

#### Returns
| type | description |
| --- | --- |
| Promise<string> | A promise which resolves to the absolute path of the created fixture root. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
async function createFixture(){
	var root_path = await FSNS.mkdtemp( PathNS.join( OSNS.tmpdir(), 'cno-files-test-' ) );
	await FSNS.mkdir( PathNS.join( root_path, 'sub' ) );
	await FSNS.mkdir( PathNS.join( root_path, 'empty' ) );
	await FSNS.mkdir( PathNS.join( root_path, 'sub', 'nested' ) );
	await FSNS.writeFile( PathNS.join( root_path, 'a.txt' ), 'AAAA' );
	await FSNS.writeFile( PathNS.join( root_path, 'b.txt' ), 'BBBBBBBB' );
	await FSNS.writeFile( PathNS.join( root_path, 'sub', 'c.bin' ), 'CCCCCCCCCCCC' );
	await FSNS.writeFile( PathNS.join( root_path, 'sub', 'nested', 'd.txt' ), 'D' );
	await FSNS.symlink( PathNS.join( root_path, 'a.txt' ), PathNS.join( root_path, 'link.txt' ) );
	FIXTURE.path = root_path;
	return root_path;
}
/**
### removeFixture
> Recursively removes the temporary fixture tree created by [createFixture](#createfixture), if it exists.

#### Returns
| type | description |
| --- | --- |
| Promise<void> | A promise which resolves once the fixture has been removed. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
async function removeFixture(){
	if( FIXTURE.path != null ){
		await FSNS.rm( FIXTURE.path, { recursive: true, force: true } );
		FIXTURE.path = null;
	}
}
/**
### findChildByName
> Returns the first child of the given `TreeItem` whose `name` matches the given name, or `undefined` if there is none.

#### Parametres
| name | type | description |
| --- | --- | --- |
| item | object | The `TreeItem` to search. |
| name | string | The name of the child to find. |

#### Returns
| type | description |
| --- | --- |
| object\|undefined | The matching child, or `undefined`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function findChildByName( item, name ){
	return item.children.find( ( candidate ) => candidate.name === name );
}
/**
### containsOnlyNames
> Returns `true` if the given `TreeItem`'s children consist of exactly the given names, in any order.

#### Parametres
| name | type | description |
| --- | --- | --- |
| item | object | The `TreeItem` whose children to check. |
| names | Array | The expected child names. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if the sets of names are equal. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function containsOnlyNames( item, names ){
	var actual_names = item.children.map( ( child ) => child.name ).sort();
	return AssertNS.deepEqual( actual_names, [ ...names ].sort() ) ?? true;
}
/**
### everyNodeSatisfies
> Returns `true` if `predicate` returns `true` for the given `TreeItem` and, recursively, every one of its descendants.

#### Parametres
| name | type | description |
| --- | --- | --- |
| item | object | The `TreeItem` to start from. |
| predicate | function | A function receiving a node, returning `true` if it satisfies the invariant. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if every node in the subtree satisfies `predicate`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function everyNodeSatisfies( item, predicate ){
	if( predicate( item ) !== true ){
		return false;
	}
	return item.children.every( ( child ) => everyNodeSatisfies( child, predicate ) );
}

//# Global Variables
/**## Functions*/
TestNS.test( 'getHJSONFromPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getHJSONFromPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getHJSONFromPath } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'read-error', success: false, args: [ 'fake-file.tmp' ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'parse-error', success: false, args: [ 'CHANGELOG.md' ], expected: { constructor: Error } } );
	tm.addCondition( {
		name: 'package.json',
		success: true,
		promise: true,
		args: [ 'package.json' ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( resolved != null && typeof( resolved ) === 'object' && typeof( resolved.name ) === 'string' );
		}
	} );
	await tm.run();
} );
TestNS.test( 'getHJSONFromObject', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getHJSONFromObject } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getHJSONFromObject } );
	tm.addCondition( {
		name: 'success',
		success: true,
		args: [ { a: true } ],
		expected: `{${OSNS.EOL}\t"a": true${OSNS.EOL}}`
	} );
	tm.addCondition( {
		name: 'success-custom-options',
		success: true,
		args: [ { a: 1 }, { bracesSameLine: true, quotes: 'all', separator: true, space: '\t' } ],
		expected: `{${OSNS.EOL}\t"a": 1${OSNS.EOL}}`
	} );
	await tm.run();
} );
TestNS.test( 'writeHJSONToPath', async function( t ){
	var temp_path = PathNS.join( OSNS.tmpdir(), `cno-files-test-write-${process.pid}.hjson` );
	var write_hjson_to_path = async function( input_object, path ){
		// `writeHJSONToPath` is not exported from the namespace, so exercise it through the default export.
		return defaultExport.writeHJSONToPath( input_object, path );
	};
	await write_hjson_to_path( { hello: 'world' }, temp_path );
	var read_back = await defaultExport.getHJSONFromPath( temp_path );
	AssertNS.deepStrictEqual( read_back, { hello: 'world' } );
	await FSNS.rm( temp_path, { force: true } );
	// A read of the now-missing file rejects with a wrapped error.
	await AssertNS.rejects( defaultExport.getHJSONFromPath( temp_path ), ( error ) => error.constructor === Error );
	// Writing to an unwritable path rejects with a wrapped error.
	await AssertNS.rejects( defaultExport.writeHJSONToPath( { a: 1 }, PathNS.join( OSNS.tmpdir(), 'no-such-directory-xyz', 'file.hjson' ) ), ( error ) => error.constructor === Error );
} );
TestNS.test( 'getDirentArrayFromDirectoryPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getDirentArrayFromDirectoryPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getDirentArrayFromDirectoryPath } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'read-error', success: false, args: [ 'fake-directory' ], expected: { constructor: Error } } );
	tm.addCondition( {
		name: 'success',
		success: true,
		promise: true,
		args: [ 'src' ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( Array.isArray( resolved ) === true && resolved.length > 0 && typeof( resolved[0].isFile ) === 'function' );
		}
	} );
	tm.addCondition( {
		name: 'withFileTypes-false',
		success: false,
		args: [ 'src', { withFileTypes: false } ],
		expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_VALUE' }
	} );
	await tm.run();
} );
TestNS.test( 'getUnixTypeFromStatObject', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getUnixTypeFromStatObject } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getUnixTypeFromStatObject } );
	tm.addCondition( { name: 'null', success: true, args: [ null ], expected: 'unknown' } );
	tm.addCondition( { name: 'undefined', success: true, args: [ undefined ], expected: 'unknown' } );
	tm.addCondition( { name: 'no-mode', success: true, args: [ {} ], expected: 'unknown' } );
	// Each `S_IF*` type bitflag from `fs.constants` should be classified correctly.
	for( const [ flag_name, unix_type ] of [
		[ 'S_IFIFO', 'fifo' ],
		[ 'S_IFCHR', 'character-device' ],
		[ 'S_IFDIR', 'directory' ],
		[ 'S_IFBLK', 'block-device' ],
		[ 'S_IFREG', 'file' ],
		[ 'S_IFLNK', 'symbolic-link' ],
		[ 'S_IFSOCK', 'socket' ]
	] ){
		// Some `S_IF*` constants are not defined on Windows; skip those.
		if( FSNS.constants[flag_name] === undefined ){
			continue;
		}
		tm.addCondition( {
			name: flag_name,
			success: true,
			args: [ { mode: FSNS.constants[flag_name] } ],
			expected: unix_type
		} );
		// The same, but with a `BigInt` mode as produced by `stat`ing with `bigint: true`.
		tm.addCondition( {
			name: `${flag_name}-bigint`,
			success: true,
			args: [ { mode: BigInt( FSNS.constants[flag_name] ) } ],
			expected: unix_type
		} );
	}
	await tm.run();
} );
TestNS.test( 'getUnixTypeFromDirentObject', async function( t ){
	var make_dirent = function( name ){
		return { name, isFile: () => name === 'file', isDirectory: () => name === 'directory', isSymbolicLink: () => name === 'symbolic-link', isFIFO: () => name === 'fifo', isCharacterDevice: () => name === 'character-device', isBlockDevice: () => name === 'block-device', isSocket: () => name === 'socket' };
	};
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getUnixTypeFromDirentObject } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getUnixTypeFromDirentObject } );
	tm.addCondition( { name: 'null', success: true, args: [ null ], expected: 'unknown' } );
	tm.addCondition( { name: 'plain-object', success: true, args: [ {} ], expected: 'unknown' } );
	tm.addCondition( {
		name: 'unrecognised-type',
		success: true,
		args: [ { isFile: () => false, isDirectory: () => false, isSymbolicLink: () => false, isFIFO: () => false, isCharacterDevice: () => false, isBlockDevice: () => false, isSocket: () => false } ],
		expected: 'unknown'
	} );
	for( const name of [ 'file', 'directory', 'symbolic-link', 'fifo', 'character-device', 'block-device', 'socket' ] ){
		tm.addCondition( { name, success: true, args: [ make_dirent( name ) ], expected: name } );
	}
	await tm.run();
} );
TestNS.test( 'getPathFromDirentObject', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getPathFromDirentObject } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getPathFromDirentObject } );
	tm.addCondition( { name: 'null', success: false, args: [ null ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ 'not-an-object' ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'parentPath', success: true, args: [ { parentPath: '/tmp/x', name: 'y' } ], expected: PathNS.join( '/tmp/x', 'y' ) } );
	tm.addCondition( { name: 'legacy-path', success: true, args: [ { path: '/tmp/x', name: 'y' } ], expected: PathNS.join( '/tmp/x', 'y' ) } );
	await tm.run();
} );
TestNS.test( 'isExcludedFromPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.isExcludedFromPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.isExcludedFromPath } );
	tm.addCondition( { name: 'no-regexps', success: true, args: [ 'a.js', 'src/a.js', [] ], expected: false } );
	tm.addCondition( { name: 'name-match', success: true, args: [ 'node_modules', 'src/node_modules', [ /node_modules/ ] ], expected: true } );
	tm.addCondition( { name: 'path-match', success: true, args: [ 'index.js', 'src/generated/index.js', [ /generated/ ] ], expected: true } );
	tm.addCondition( { name: 'no-match', success: true, args: [ 'index.js', 'src/index.js', [ /\.tmp$/ ] ], expected: false } );
	await tm.run();
} );
TestNS.test( 'addSizes', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.addSizes } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.addSizes } );
	tm.addCondition( { name: 'numbers', success: true, args: [ 1, 2 ], expected: 3 } );
	tm.addCondition( { name: 'bigints', success: true, args: [ 1n, 2n ], expected: 3n } );
	tm.addCondition( { name: 'mixed', success: true, args: [ 1, 2n ], expected: 3n } );
	tm.addCondition( { name: 'mixed-reversed', success: true, args: [ 1n, 2 ], expected: 3n } );
	tm.addCondition( { name: 'null-as-zero', success: true, args: [ null, 5 ], expected: 5 } );
	tm.addCondition( { name: 'undefined-as-zero', success: true, args: [ undefined, undefined ], expected: 0 } );
	tm.addCondition( { name: 'null-with-bigint', success: true, args: [ undefined, 5n ], expected: 5n } );
	await tm.run();
} );
TestNS.test( 'getNameFromPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getNameFromPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getNameFromPath } );
	tm.addCondition( { name: 'null', success: true, args: [], expected: PathNS.basename( PathNS.normalize( '.' ) ) } );
	tm.addCondition( { name: 'simple', success: true, args: [ '/tmp/foo/bar.txt' ], expected: 'bar.txt' } );
	tm.addCondition( { name: 'unnormalised', success: true, args: [ '/tmp/foo/../bar.txt' ], expected: 'bar.txt' } );
	tm.addCondition( { name: 'trailing-separator', success: true, args: [ '/tmp/foo/' ], expected: 'foo' } );
	await tm.run();
} );
TestNS.test( 'getDirectoryFromPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getDirectoryFromPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getDirectoryFromPath } );
	tm.addCondition( { name: 'null', success: true, args: [], expected: PathNS.dirname( PathNS.normalize( '..' ) ) } );
	tm.addCondition( { name: 'simple', success: true, args: [ '/tmp/foo/bar.txt' ], expected: PathNS.dirname( PathNS.normalize( '/tmp/foo/bar.txt' ) ) } );
	tm.addCondition( { name: 'unnormalised', success: true, args: [ '/tmp/foo/../bar.txt' ], expected: PathNS.dirname( PathNS.normalize( '/tmp/foo/../bar.txt' ) ) } );
	await tm.run();
} );
TestNS.test( 'getPathFromRoot', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getPathFromRoot } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getPathFromRoot } );
	tm.addCondition( { name: 'single', success: true, args: [ 'etc' ], expected: PathNS.join( '/', 'etc' ) } );
	tm.addCondition( { name: 'multiple', success: true, args: [ 'etc', 'cron.d' ], expected: PathNS.join( '/', 'etc', 'cron.d' ) } );
	tm.addCondition( { name: 'absolute-segment', success: true, args: [ '/etc', 'cron.d' ], expected: PathNS.join( '/', '/etc', 'cron.d' ) } );
	await tm.run();
} );
TestNS.test( 'getPathFromCWD', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getPathFromCWD } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getPathFromCWD } );
	tm.addCondition( { name: 'no-segments', success: true, args: [], expected: PathNS.join( process.cwd() ) } );
	tm.addCondition( { name: 'segment', success: true, args: [ 'src' ], expected: PathNS.join( process.cwd(), 'src' ) } );
	await tm.run();
} );
TestNS.test( 'getPathFromHome', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getPathFromHome } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getPathFromHome } );
	tm.addCondition( { name: 'no-segments', success: true, args: [], expected: PathNS.join( OSNS.homedir() ) } );
	tm.addCondition( { name: 'segment', success: true, args: [ '.config' ], expected: PathNS.join( OSNS.homedir(), '.config' ) } );
	await tm.run();
} );
TestNS.test( 'addUnixType', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.addUnixType } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.addUnixType } );
	tm.addCondition( {
		name: 'file',
		success: true,
		args: [ { mode: FSNS.constants.S_IFREG } ],
		expected: { mode: FSNS.constants.S_IFREG, unixType: 'file' }
	} );
	tm.addCondition( {
		name: 'directory-bigint',
		success: true,
		args: [ { mode: BigInt( FSNS.constants.S_IFDIR ) } ],
		expected: { mode: BigInt( FSNS.constants.S_IFDIR ), unixType: 'directory' }
	} );
	tm.addCondition( { name: 'no-mode', success: true, args: [ {} ], expected: { unixType: 'unknown' } } );
	tm.addCondition( { name: 'null-mode', success: true, args: [ { mode: null } ], expected: { mode: null, unixType: 'unknown' } } );
	await tm.run();
} );
TestNS.test( 'getFormattedStat', async function( t ){
	var fake_stat = { dev: 1, ino: 2, mode: FSNS.constants.S_IFREG, nlink: 3, uid: 4, gid: 5, rdev: 6, size: 7, blksize: 8, blocks: 9, atime: new Date( 10 ), ctime: new Date( 11 ), mtime: new Date( 12 ), birthtime: new Date( 13 ) };
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.getFormattedStat } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.getFormattedStat } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( {
		name: 'default',
		success: true,
		args: [ { statObject: fake_stat } ],
		expected: { deviceID: 1, inode: 2, mode: FSNS.constants.S_IFREG, numberOfLinks: 3, userID: 4, groupID: 5, representsDevice: 6, fileSize: 7, blockSize: 8, blocks: 9, accessTime: fake_stat.atime, changeTime: fake_stat.ctime, modificationTime: fake_stat.mtime, birthTime: fake_stat.birthtime, unixType: 'file' }
	} );
	tm.addCondition( {
		name: 'custom-property-names',
		success: true,
		args: [ { statObject: fake_stat, propertyNames: { dev: 'device', ino: false, mode: true } } ],
		expected: { device: 1, mode: FSNS.constants.S_IFREG, unixType: 'file' }
	} );
	tm.addCondition( {
		name: 'no-unix-type',
		success: true,
		args: [ { statObject: fake_stat, unixType: false } ],
		expected: ( value ) => ( 'unixType' in value ) === false
	} );
	tm.addCondition( {
		name: 'existing-unix-type',
		success: true,
		args: [ { statObject: { ...fake_stat, unixType: 'file' }, unixType: false } ],
		expected: ( value ) => ( value.unixType === 'file' )
	} );
	tm.addCondition( {
		name: 'no-property-names-no-unix-type',
		success: true,
		args: [ { statObject: fake_stat, propertyNames: null, unixType: false } ],
		expected: ( value ) => ( value === fake_stat )
	} );
	tm.addCondition( {
		name: 'no-property-names-with-unix-type',
		success: true,
		args: [ { statObject: { ...fake_stat }, propertyNames: null, unixType: true } ],
		expected: ( value ) => ( value.unixType === 'file' && value.size === fake_stat.size )
	} );
	tm.addCondition( {
		name: 'noop',
		success: true,
		args: [ { statObject: fake_stat, noop: true } ],
		expected: null
	} );
	await tm.run();
} );
TestNS.test( 'statPath', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.statPath } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.statPath } );
	tm.addCondition( { name: 'invalid-path', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-follow', success: false, args: [ 'package.json', 'yes' ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-bigint', success: false, args: [ 'package.json', true, 'yes' ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'missing-path', success: false, promise: true, args: [ 'no-such-path-xyz' ], expected: { constructor: Error } } );
	tm.addCondition( {
		name: 'number-mode',
		success: true,
		promise: true,
		args: [ 'package.json' ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( typeof( resolved.size ) === 'number' && resolved.isFile() === true );
		}
	} );
	tm.addCondition( {
		name: 'bigint-mode',
		success: true,
		promise: true,
		args: [ 'package.json', true, true ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( typeof( resolved.size ) === 'bigint' && resolved.isFile() === true );
		}
	} );
	await tm.run();
} );
TestNS.test( 'statOptions', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.statOptions } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.statOptions } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ false ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( {
		name: 'default',
		success: true,
		promise: true,
		args: [ { path: 'package.json' } ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( resolved.unixType === 'file' && resolved.isFile() === true && typeof( resolved.size ) === 'number' );
		}
	} );
	tm.addCondition( {
		name: 'bigint',
		success: true,
		promise: true,
		args: [ { path: 'package.json', bigint: true } ],
		expected: async ( value ) => ( typeof( ( await value ).size ) === 'bigint' )
	} );
	tm.addCondition( {
		name: 'no-unix-type',
		success: true,
		promise: true,
		args: [ { path: 'package.json', unixType: false } ],
		expected: async ( value ) => ( ( 'unixType' in ( await value ) ) === false )
	} );
	tm.addCondition( {
		name: 'verbose-property-names',
		success: true,
		promise: true,
		args: [ { path: 'package.json', verbosePropertyNames: true } ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( typeof( resolved.fileSize ) === 'number' && resolved.unixType === 'file' && ( 'size' in resolved ) === false );
		}
	} );
	tm.addCondition( {
		name: 'verbose-no-unix-type',
		success: true,
		promise: true,
		args: [ { path: 'package.json', verbosePropertyNames: true, unixType: false } ],
		expected: async ( value ) => {
			var resolved = await value;
			return ( ( 'unixType' in resolved ) === false && typeof( resolved.fileSize ) === 'number' );
		}
	} );
	tm.addCondition( { name: 'missing-path', success: false, promise: true, args: [ { path: 'no-such-path-xyz' } ], expected: { constructor: Error } } );
	tm.addCondition( { name: 'noop', success: true, args: [ { path: 'package.json', noop: true } ], expected: null } );
	await tm.run();
} );
TestNS.test( 'TreeRoot', async function( t ){
	var root = defaultExport.TreeRoot();
	AssertNS.deepStrictEqual( root.name, '[root]' );
	AssertNS.deepStrictEqual( root.children, [] );
	AssertNS.assertInstanceof( root, defaultExport.Tree );
	AssertNS.deepStrictEqual( root.children, root.childrenArray );
	var child_index = root.addChild( { size: 1 } );
	AssertNS.assertInstanceof( root.getChild( child_index ), defaultExport.Tree );
	AssertNS.deepStrictEqual( root.getChild( child_index ) instanceof defaultExport.TreeRoot, false );
	var named = namespaceExport.TreeRoot( { name: 'custom' } );
	AssertNS.deepStrictEqual( named.name, 'custom' );
	AssertNS.assertInstanceof( new defaultExport.TreeRoot(), defaultExport.TreeRoot );
	var provided_children = [ 1, 2 ];
	AssertNS.deepStrictEqual( defaultExport.TreeRoot( { children: provided_children } ).children, provided_children );
} );
TestNS.test( 'TreeItem', async function( t ){
	// Construction without `new` behaves like construction with it.
	var item = defaultExport.TreeItem( { name: 'thing', path: '/tmp/thing' } );
	AssertNS.assertInstanceof( item, defaultExport.TreeItem );
	AssertNS.deepStrictEqual( item.name, 'thing' );
	AssertNS.deepStrictEqual( item.relativePath, '/tmp/thing' );
	AssertNS.deepStrictEqual( item.absolutePath, PathNS.resolve( '/tmp/thing' ) );
	AssertNS.deepStrictEqual( item.url.href, URLNS.pathToFileURL( PathNS.resolve( '/tmp/thing' ) ).href );
	AssertNS.deepStrictEqual( item.children, [] );
	AssertNS.assertInstanceof( item, defaultExport.Tree );
	AssertNS.deepStrictEqual( defaultExport.Tree.isTree( item ), true );
	AssertNS.deepStrictEqual( item.children, item.childrenArray );
	AssertNS.deepStrictEqual( item.parentItem, item.parentObject );
	AssertNS.deepStrictEqual( typeof( item.countChildren ), 'function' );
	AssertNS.deepStrictEqual( typeof( item.getChild ), 'function' );
	AssertNS.deepStrictEqual( typeof( item.removeChild ), 'function' );
	AssertNS.deepStrictEqual( typeof( item.uid ), 'string' );
	AssertNS.deepStrictEqual( typeof( item.created ), 'string' );
	// A `path` alone derives the name from the path's basename.
	AssertNS.deepStrictEqual( defaultExport.TreeItem( { path: '/tmp/thing.txt' } ).name, 'thing.txt' );
	// No path at all means the item means the working directory.
	var cwd_item = defaultExport.TreeItem();
	AssertNS.deepStrictEqual( cwd_item.name, null );
	AssertNS.deepStrictEqual( cwd_item.relativePath, '' );
	AssertNS.deepStrictEqual( cwd_item.absolutePath, PathNS.resolve( '' ) );
	// Explicit properties win over derived ones.
	var explicit = defaultExport.TreeItem( { path: '/a/b', name: 'n', relativePath: 'r', absolutePath: '/abs', url: 'file:///u', unixType: 'file', size: 5 } );
	AssertNS.deepStrictEqual( explicit.name, 'n' );
	AssertNS.deepStrictEqual( explicit.relativePath, 'r' );
	AssertNS.deepStrictEqual( explicit.absolutePath, '/abs' );
	AssertNS.deepStrictEqual( explicit.url, 'file:///u' );
	AssertNS.deepStrictEqual( explicit.unixType, 'file' );
	AssertNS.deepStrictEqual( explicit.size, 5 );
	// Setting `absolutePath` invalidates the cached `url`, forcing it to be re-derived.
	explicit.absolutePath = '/other';
	AssertNS.deepStrictEqual( explicit.url.href, URLNS.pathToFileURL( PathNS.resolve( '/other' ) ).href );
	// `size` falls back to the stat object's `size`.
	var with_stat = defaultExport.TreeItem( { statObject: { mode: FSNS.constants.S_IFREG, size: 42 } } );
	AssertNS.deepStrictEqual( with_stat.unixType, 'file' );
	AssertNS.deepStrictEqual( with_stat.size, 42 );
	AssertNS.deepStrictEqual( defaultExport.TreeItem( {} ).size, null );
	// Children can be provided directly.
	AssertNS.deepStrictEqual( defaultExport.TreeItem( { children: [ 1 ] } ).children, [ 1 ] );
	// `direntObject` sets `name`, `relativePath` and `unixType`.
	var dirent_item = defaultExport.TreeItem( { direntObject: { parentPath: '/tmp', name: 'e.txt', isFile: () => true, isDirectory: () => false, isSymbolicLink: () => false, isFIFO: () => false, isCharacterDevice: () => false, isBlockDevice: () => false, isSocket: () => false } } );
	AssertNS.deepStrictEqual( dirent_item.name, 'e.txt' );
	AssertNS.deepStrictEqual( dirent_item.relativePath, PathNS.join( '/tmp', 'e.txt' ) );
	AssertNS.deepStrictEqual( dirent_item.unixType, 'file' );
	// Setting `direntObject` after construction has the same effect.
	var reassigned = defaultExport.TreeItem();
	reassigned.direntObject = { parentPath: '/tmp', name: 'd', isFile: () => false, isDirectory: () => true, isSymbolicLink: () => false, isFIFO: () => false, isCharacterDevice: () => false, isBlockDevice: () => false, isSocket: () => false };
	AssertNS.deepStrictEqual( reassigned.name, 'd' );
	AssertNS.deepStrictEqual( reassigned.unixType, 'directory' );
	AssertNS.deepStrictEqual( reassigned.direntObject.name, 'd' );
	// Invalid `direntObject` throws.
	AssertNS.throws( () => defaultExport.TreeItem( { direntObject: 'nope' } ), ( error ) => error.code === 'ERR_INVALID_ARG_TYPE' );
	// `createChildItem`/`addChild` link children to their parent and return the new index.
	var parent = defaultExport.TreeItem( { path: '/tmp/parent' } );
	AssertNS.deepStrictEqual( parent.addChild( { name: 'kid' } ), 0 );
	AssertNS.deepStrictEqual( parent.children[0].name, 'kid' );
	AssertNS.deepStrictEqual( parent.children[0].parentItem, parent );
	AssertNS.deepStrictEqual( parent.children[0].relativePath, PathNS.join( '/tmp/parent', 'kid' ) );
	AssertNS.deepStrictEqual( parent.addChild( { name: 'kid2' } ), 1 );
	AssertNS.deepStrictEqual( parent.createChildItem( { name: 'kid3' } ).parentItem, parent );
	AssertNS.deepStrictEqual( parent.children.length, 2 );
} );
TestNS.test( 'TreeItem.prototype.stat/hash', async function( t ){
	await createFixture();
	try{
		var file_item = defaultExport.TreeItem( { path: PathNS.join( FIXTURE.path, 'a.txt' ) } );
		var returned = await file_item.stat();
		AssertNS.deepStrictEqual( returned, file_item );
		AssertNS.deepStrictEqual( file_item.unixType, 'file' );
		AssertNS.deepStrictEqual( file_item.size, FIXTURE.sizes['a.txt'] );
		// `stat` with `bigint: true` yields a `BigInt` size.
		var big_item = defaultExport.TreeItem( { path: PathNS.join( FIXTURE.path, 'b.txt' ) } );
		await big_item.stat( { bigint: true } );
		AssertNS.deepStrictEqual( typeof( big_item.size ), 'bigint' );
		// Statting a missing item rejects with a wrapped error.
		var missing_item = defaultExport.TreeItem( { path: PathNS.join( FIXTURE.path, 'nope' ) } );
		await AssertNS.rejects( missing_item.stat(), ( error ) => error.constructor === Error && error.cause != null );
		// Hashing stores a Base16 `sha256` property and resolves to the same string.
		var hash_item = defaultExport.TreeItem( { path: PathNS.join( FIXTURE.path, 'a.txt' ) } );
		var hash_string = await hash_item.hash();
		AssertNS.deepStrictEqual( hash_string, getBase16FromBuffer( await getSHA256FromString( 'AAAA' ) ) );
		AssertNS.deepStrictEqual( hash_item.sha256, hash_string );
		// Base64 hashing is also supported.
		var base64_item = defaultExport.TreeItem( { path: PathNS.join( FIXTURE.path, 'a.txt' ) } );
		var base64_string = await base64_item.hash( { formatOptions: { format: 'base64' } } );
		AssertNS.deepStrictEqual( base64_string, getBase64FromBuffer( await getSHA256FromString( 'AAAA' ) ) );
		AssertNS.deepStrictEqual( base64_item.sha256, base64_string );
		// Unsupported algorithms and formats throw.
		AssertNS.throws( () => hash_item.hash( { hashOptions: { hash: 'md5' } } ), ( error ) => error.code === 'ERR_INVALID_ARG_VALUE' );
		AssertNS.throws( () => hash_item.hash( { formatOptions: { format: 'base32' } } ), ( error ) => error.code === 'ERR_INVALID_ARG_VALUE' );
		// Hashing a missing file rejects with a wrapped error.
		await AssertNS.rejects( missing_item.hash(), ( error ) => error.constructor === Error && error.cause != null );
		// `noop` resolves to `null` and stores nothing.
		AssertNS.deepStrictEqual( await hash_item.hash( { noop: true } ), null );
		// A `validationFunction` returning `false` short-circuits to `null` without hashing.
		AssertNS.deepStrictEqual( await hash_item.hash( { validationFunction: () => false } ), null );
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'TreeItem.prototype.processAsync', async function( t ){
	var return_error = null;
	await createFixture();
	try{
		// Non-recursive processing stats only the root.
		var shallow_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		var shallow_returned = await shallow_root.processAsync();
		AssertNS.deepStrictEqual( shallow_returned, shallow_root );
		AssertNS.deepStrictEqual( shallow_root.unixType, 'directory' );
		AssertNS.deepStrictEqual( shallow_root.children.length, 0 );
		// Recursive processing populates the whole tree.
		var root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await root.processAsync( { recursive: true } );
		AssertNS.deepStrictEqual( root.children.length, 5 );
		containsOnlyNames( root, [ 'a.txt', 'b.txt', 'link.txt', 'empty', 'sub' ] );
		var sub = findChildByName( root, 'sub' );
		containsOnlyNames( sub, [ 'c.bin', 'nested' ] );
		containsOnlyNames( findChildByName( sub, 'nested' ), [ 'd.txt' ] );
		AssertNS.deepStrictEqual( findChildByName( root, 'empty' ).children.length, 0 );
		// Exclusion regexes omit matching entries and their subtrees.
		var excluded_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await excluded_root.processAsync( { recursive: true, excludeRegExpArray: [ /\.txt$/ ] } );
		containsOnlyNames( excluded_root, [ 'empty', 'sub' ] );
		containsOnlyNames( findChildByName( excluded_root, 'sub' ), [ 'c.bin', 'nested' ] );
		containsOnlyNames( findChildByName( findChildByName( excluded_root, 'sub' ), 'nested' ), [] );
		// Excluding by root-relative path also works.
		var path_excluded_root = [];
		var exclude_path = '';
		var exclude_regexp = null;
		try{
			path_excluded_root = defaultExport.TreeItem( { path: FIXTURE.path } );
			exclude_path = PathNS.join( 'sub', 'nested' );
			exclude_regexp = new RegExp( exclude_path.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' ) );
			await path_excluded_root.processAsync( { recursive: true, rootPath: FIXTURE.path, excludeRegExpArray: [ exclude_regexp ] } );
			containsOnlyNames( findChildByName( path_excluded_root, 'sub' ), [ 'c.bin' ] );
		} catch( error ){
			return_error = new Error( `For path_excluded_root=${path_excluded_root} exclude_path=${exclude_path} exclude_regexp=${exclude_regexp}, caught error: ${error}`, { cause: error } );
			throw return_error;
		}
		// `maxDepth` limits descent: children are listed, descendants aren't.
		var depth_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await depth_root.processAsync( { recursive: true, maxDepth: 1 } );
		AssertNS.deepStrictEqual( depth_root.children.length, 5 );
		AssertNS.deepStrictEqual( findChildByName( depth_root, 'sub' ).children.length, 0 );
		// Hashes are computed for regular files when requested.
		var hashed_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await hashed_root.processAsync( { recursive: true, hash: true } );
		var hashed_file = findChildByName( hashed_root, 'a.txt' );
		AssertNS.deepStrictEqual( hashed_file.sha256, getBase16FromBuffer( await getSHA256FromString( 'AAAA' ) ) );
		AssertNS.deepStrictEqual( findChildByName( hashed_root, 'empty' ).sha256, undefined );
		// `stat: false` leaves the item un-statted.
		var unstat_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await unstat_root.processAsync( { stat: false } );
		AssertNS.deepStrictEqual( unstat_root.unixType, undefined );
		// `readdirOptions` are passed through to `readdir`.
		var options_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await options_root.processAsync( { recursive: true, readdirOptions: { encoding: 'utf8' } } );
		AssertNS.deepStrictEqual( options_root.children.length, 5 );
		// Invalid options throw.
		AssertNS.throws( () => root.processAsync( { excludeRegExpArray: 'nope' } ), ( error ) => error.code === 'ERR_INVALID_ARG_TYPE' );
		AssertNS.throws( () => root.processAsync( { excludeRegExpArray: [ 'nope' ] } ), ( error ) => error.code === 'ERR_INVALID_ARG_VALUE' );
		AssertNS.throws( () => root.processAsync( { maxDepth: -1 } ), ( error ) => error.code === 'ERR_INVALID_ARG_TYPE' );
		AssertNS.throws( () => root.processAsync( { maxDepth: Number.NaN } ), ( error ) => error.code === 'ERR_INVALID_ARG_TYPE' );
		// `noop` resolves to the item without processing it.
		var noop_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		AssertNS.deepStrictEqual( await noop_root.processAsync( { noop: true } ), noop_root );
		AssertNS.deepStrictEqual( noop_root.unixType, undefined );
		// A readdir failure during recursion rejects with a wrapped error.
		var broken_root = defaultExport.TreeItem( { path: FIXTURE.path } );
		await AssertNS.rejects( broken_root.processAsync( { recursive: true, readdirOptions: { encoding: 'not-a-real-encoding' } } ), ( error ) => error.constructor === Error && error.cause != null );
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'TreeItem.createFromDirectory', async function( t ){
	await createFixture();
	try{
		var root = await defaultExport.TreeItem.createFromDirectory( FIXTURE.path );
		AssertNS.assertInstanceof( root, defaultExport.TreeItem );
		AssertNS.deepStrictEqual( root.unixType, 'directory' );
		AssertNS.deepStrictEqual( root.children.length, 5 );
		containsOnlyNames( findChildByName( root, 'sub' ), [ 'c.bin', 'nested' ] );
		await AssertNS.rejects( defaultExport.TreeItem.createFromDirectory( PathNS.join( FIXTURE.path, 'nope' ) ), ( error ) => error.constructor === Error );
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'TreeItem.prototype.aggregate', async function( t ){
	await createFixture();
	try{
		var root = await defaultExport.TreeItem.createFromDirectory( FIXTURE.path );
		var returned = root.aggregate();
		AssertNS.deepStrictEqual( returned, root );
		// The root's `percentageOfParent` is always 100.
		AssertNS.deepStrictEqual( root.percentageOfParent, 100 );
		// `createFromDirectory` doesn't follow symlinks, so `link.txt` is counted as other rather than as a file.
		AssertNS.deepStrictEqual( root.fileCount, 4 ); // a.txt, b.txt, c.bin, d.txt
		AssertNS.deepStrictEqual( root.directoryCount, 4 ); // the root itself, sub, empty, nested
		AssertNS.deepStrictEqual( root.otherCount, 1 ); // link.txt, an unfollowed symlink
		// Aggregates are self-consistent at every node.
		AssertNS.deepStrictEqual( everyNodeSatisfies( root, ( node ) => {
			var expected_size = node.size ?? 0;
			var expected_files = node.unixType === 'file' ? 1 : 0;
			var expected_directories = node.unixType === 'directory' ? 1 : 0;
			var expected_others = node.unixType != null && node.unixType !== 'file' && node.unixType !== 'directory' ? 1 : 0;
			for( const child of node.children ){
				expected_size += child.totalSize;
				expected_files += child.fileCount;
				expected_directories += child.directoryCount;
				expected_others += child.otherCount;
			}
			return node.totalSize === expected_size && node.fileCount === expected_files && node.directoryCount === expected_directories && node.otherCount === expected_others;
		} ), true );
		// A child's `percentageOfParent` is its share of its parent's `totalSize`.
		for( const child of root.children ){
			AssertNS.deepStrictEqual( child.percentageOfParent, ( child.totalSize / root.totalSize ) * 100 );
		}
		// `sortBySize` orders each directory's children largest-first.
		var sorted_root = await defaultExport.TreeItem.createFromDirectory( FIXTURE.path );
		sorted_root.aggregate( { sortBySize: true } );
		for( const node of [ sorted_root, findChildByName( sorted_root, 'sub' ) ] ){
			for( var index = 1; index < node.children.length; index++ ){
				AssertNS.assertTruthy( node.children[index - 1].totalSize >= node.children[index].totalSize );
			}
		}
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'TreeItem.prototype.serialise', async function( t ){
	await createFixture();
	try{
		var root = await defaultExport.dirstat( { path: FIXTURE.path, statOptions: { bigint: true }, hash: true } );
		var serialised = root.serialise();
		// The serialised form is JSON-safe.
		var parsed = JSON.parse( JSON.stringify( serialised ) );
		AssertNS.deepStrictEqual( parsed.name, root.name );
		AssertNS.deepStrictEqual( parsed.url, String( root.url ) );
		AssertNS.deepStrictEqual( parsed.totalSize, root.totalSize.toString() );
		AssertNS.deepStrictEqual( typeof( parsed.children[0].size ), 'string' );
		AssertNS.deepStrictEqual( parsed.children.length, root.children.length );
		// Non-recursive serialisation drops the children.
		AssertNS.deepStrictEqual( root.serialise( { recursive: false } ).children, [] );
		// `sha256` appears only when a hash was computed.
		AssertNS.deepStrictEqual( typeof( findByName( parsed, 'a.txt' ).sha256 ), 'string' );
		AssertNS.deepStrictEqual( findByName( parsed, 'empty' ).sha256, undefined );
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'dirstat', async function( t ){
	await createFixture();
	try{
		var root = await defaultExport.dirstat( { path: FIXTURE.path } );
		AssertNS.assertInstanceof( root, defaultExport.TreeItem );
		AssertNS.deepStrictEqual( root.name, PathNS.basename( FIXTURE.path ) );
		AssertNS.deepStrictEqual( root.unixType, 'directory' );
		AssertNS.deepStrictEqual( root.relativePath, FIXTURE.path );
		// Recurse by default.
		containsOnlyNames( root, [ 'a.txt', 'b.txt', 'link.txt', 'empty', 'sub' ] );
		containsOnlyNames( findChildByName( findChildByName( root, 'sub' ), 'nested' ), [ 'd.txt' ] );
		AssertNS.deepStrictEqual( findChildByName( root, 'a.txt' ).size, FIXTURE.sizes['a.txt'] );
		AssertNS.assertLessThanOrEqual( findChildByName( root, 'sub' ).size, FIXTURE.directorySizeUpperBound );
		// Symlinks are followed by default.
		AssertNS.deepStrictEqual( findChildByName( root, 'link.txt' ).unixType, 'file' );
		AssertNS.deepStrictEqual( findChildByName( root, 'link.txt' ).size, FIXTURE.sizes['a.txt'] );
		// With `followSymbolicLinks: false`, the symlink is reported as a symlink.
		var non_followed = await defaultExport.dirstat( { path: FIXTURE.path, statOptions: { followSymbolicLinks: false } } );
		AssertNS.deepStrictEqual( findChildByName( non_followed, 'link.txt' ).unixType, 'symbolic-link' );
		// `recursive: false` processes only the root.
		var shallow = await defaultExport.dirstat( { path: FIXTURE.path, recursive: false } );
		AssertNS.deepStrictEqual( shallow.children.length, 0 );
		AssertNS.deepStrictEqual( shallow.unixType, 'directory' );
		AssertNS.deepStrictEqual( shallow.fileCount, 0 );
		AssertNS.deepStrictEqual( shallow.directoryCount, 1 );
		// `maxDepth: 1` lists the root's children but not the grandchildren.
		var depth_one = await defaultExport.dirstat( { path: FIXTURE.path, maxDepth: 1 } );
		AssertNS.deepStrictEqual( depth_one.children.length, 5 );
		AssertNS.deepStrictEqual( findChildByName( depth_one, 'sub' ).children.length, 0 );
		// Exclusion regexes omit entries and their subtrees.
		var excluded = await defaultExport.dirstat( { path: FIXTURE.path, excludeRegExpArray: [ /b\.txt$/ ] } );
		containsOnlyNames( excluded, [ 'a.txt', 'link.txt', 'empty', 'sub' ] );
		// Hashing stores a Base16 `sha256` for every regular file.
		var hashed = await defaultExport.dirstat( { path: FIXTURE.path, hash: true } );
		AssertNS.deepStrictEqual( findChildByName( hashed, 'a.txt' ).sha256, getBase16FromBuffer( await getSHA256FromString( 'AAAA' ) ) );
		AssertNS.deepStrictEqual( findChildByName( findChildByName( findChildByName( hashed, 'sub' ), 'nested' ), 'd.txt' ).sha256, getBase16FromBuffer( await getSHA256FromString( 'D' ) ) );
		// `hashOptions`/`formatOptions` are honoured.
		var base64_hashed = await defaultExport.dirstat( { path: FIXTURE.path, hash: true, formatOptions: { format: 'base64' } } );
		AssertNS.deepStrictEqual( findChildByName( base64_hashed, 'a.txt' ).sha256, getBase64FromBuffer( await getSHA256FromString( 'AAAA' ) ) );
		// `bigint: true` produces `BigInt` sizes and `BigInt` totals, which serialise to strings.
		var big = await defaultExport.dirstat( { path: FIXTURE.path, statOptions: { bigint: true } } );
		AssertNS.deepStrictEqual( typeof( big.totalSize ), 'bigint' );
		AssertNS.deepStrictEqual( typeof( findChildByName( big, 'a.txt' ).size ), 'bigint' );
		AssertNS.deepStrictEqual( typeof( big.serialise().totalSize ), 'string' );
		// `sortBySize` orders children largest-first.
		var sorted = await defaultExport.dirstat( { path: FIXTURE.path, sortBySize: true } );
		for( var index = 1; index < sorted.children.length; index++ ){
			AssertNS.assertTruthy( sorted.children[index - 1].totalSize >= sorted.children[index].totalSize );
		}
		// A single file can be processed as its own root.
		var file_root = await defaultExport.dirstat( { path: PathNS.join( FIXTURE.path, 'a.txt' ) } );
		AssertNS.deepStrictEqual( file_root.unixType, 'file' );
		AssertNS.deepStrictEqual( file_root.totalSize, FIXTURE.sizes['a.txt'] );
		AssertNS.deepStrictEqual( file_root.fileCount, 1 );
		AssertNS.deepStrictEqual( file_root.percentageOfParent, 100 );
		AssertNS.deepStrictEqual( file_root.children.length, 0 );
		// `readdirOptions` are accepted.
		var options_root = await defaultExport.dirstat( { path: FIXTURE.path, maxDepth: 1, readdirOptions: { encoding: 'utf8' } } );
		AssertNS.deepStrictEqual( options_root.children.length, 5 );
		// `normalisePath: false` leaves the path as-is.
		var unnormalised = await defaultExport.dirstat( { path: PathNS.join( FIXTURE.path, '.', 'sub', '..' ), normalisePath: false } );
		AssertNS.deepStrictEqual( unnormalised.absolutePath, PathNS.resolve( FIXTURE.path, 'sub', '..' ) );
		// `noop` resolves to `null` without touching the filesystem.
		AssertNS.deepStrictEqual( await defaultExport.dirstat( { path: FIXTURE.path, noop: true } ), null );
		// The current working directory is used when no path is given.
		var cwd_root = await defaultExport.dirstat( { maxDepth: 0 } );
		AssertNS.deepStrictEqual( cwd_root.absolutePath, PathNS.resolve( process.cwd() ) );
		AssertNS.deepStrictEqual( cwd_root.unixType, 'directory' );
		// A missing path rejects with a wrapped error.
		await AssertNS.rejects( defaultExport.dirstat( { path: PathNS.join( FIXTURE.path, 'nope' ) } ), ( error ) => error.constructor === Error && error.cause != null );
		// A readdir failure during recursion rejects with a wrapped error.
		await AssertNS.rejects( defaultExport.dirstat( { path: FIXTURE.path, readdirOptions: { encoding: 'not-a-real-encoding' } } ), ( error ) => error.constructor === Error && error.cause != null );
	} finally{
		await removeFixture();
	}
} );
TestNS.test( 'dirstat:invalid-options', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.dirstat } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.dirstat } );
	tm.addCondition( { name: 'invalid-parametre', success: false, args: [ 'not-an-object' ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-path', success: false, args: [ { path: 5 } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-normalisePath', success: false, args: [ { normalisePath: 'yes' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-recursive', success: false, args: [ { recursive: 'yes' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-maxDepth-negative', success: false, args: [ { maxDepth: -1 } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-maxDepth-nan', success: false, args: [ { maxDepth: Number.NaN } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-maxDepth-type', success: false, args: [ { maxDepth: '1' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-excludeRegExpArray', success: false, args: [ { excludeRegExpArray: 'nope' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-excludeRegExpArray-member', success: false, args: [ { excludeRegExpArray: [ 'nope' ] } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm.addCondition( { name: 'invalid-hash', success: false, args: [ { hash: 'yes' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-sortBySize', success: false, args: [ { sortBySize: 'yes' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-statOptions', success: false, args: [ { statOptions: 'nope' } ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	await tm.run();
} );
TestNS.test( 'amEntryModule', async function( t ){
	var result = await defaultExport.amEntryModule();
	// When the test runner is the entry module, `process.argv[1]` doesn't resolve to `cno-files.js`, so this should be `false`, but it must always resolve to a boolean.
	AssertNS.deepStrictEqual( typeof( result ), 'boolean' );
	AssertNS.deepStrictEqual( await namespaceExport.amEntryModule(), result );
	// `process.argv[1]` that isn't a string (e.g. `node -e`) resolves to `false`.
	var saved_argv1 = process.argv[1];
	try{
		delete process.argv[1];
		AssertNS.deepStrictEqual( await defaultExport.amEntryModule(), false );
		// A `process.argv[1]` that can't be resolved rejects with a wrapped error.
		process.argv[1] = PathNS.join( OSNS.tmpdir(), 'cno-files-test-no-such-entry-module.js' );
		await AssertNS.rejects( defaultExport.amEntryModule(), ( error ) => error.constructor === Error && error.cause != null );
	} finally{
		process.argv[1] = saved_argv1;
	}
} );

/**## Helpers*/
/**
### findByName
> Returns the first node in the given serialised tree whose `name` matches the given name, or `undefined` if there is none.

#### Parametres
| name | type | description |
| --- | --- | --- |
| node | object | A serialised tree node. |
| name | string | The name of the node to find. |

#### Returns
| type | description |
| --- | --- |
| object\|undefined | The matching node, or `undefined`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function findByName( node, name ){
	if( node.name === name ){
		return node;
	}
	for( const child of node.children ?? [] ){
		var found = findByName( child, name );
		if( found != null ){
			return found;
		}
	}
	return undefined;
}

// cno-files.test.js EOF
