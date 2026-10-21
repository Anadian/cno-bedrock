#!/usr/bin/env node
/**
# [cno-timed-cache-map.js](src/cno-timed-cache-map.js)
> Micropackage: A time-tracked [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)-derived class for cached data.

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
	import deriveOptions from './cno-options.js';
	import { annotateThis, isDefined } from './cno-utility.js';
	import { getNowISO } from './cno-time.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-timed-cache-map.js';
//## Errors

export default function TimedCacheMap( input_options ){
	if( !new.target ){
		return new TimedCacheMap( input_options );
	}
	const DEFAULT_OPTIONS = {
		mapConstructor: Map,
		mapConstructorOptions: null
	};
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	Object.defineProperties( this, {
		updated: {
			value: getNowISO(),
			writable: true,
			enumerable: true
		},
		accessed: {
			value: getNowISO(),
			writable: true,
			enumerable: true
		},
		_map: {
			value: new options.mapConstructor( options.mapConstructorOptions )
		}
	} );
	/*this.get = function(){
		console.log( 'this.get' );
	};*/
	options.logFunction( "%o", Map.prototype );
	const prop_names = Object.getOwnPropertyNames( Map.prototype );
	for( const key of prop_names ){
		// `get` and `set` are defined on `TimedCacheMap.prototype` below so that they can track access and update times; skipping them here keeps those definitions from being shadowed by own properties bound directly to the underlying map.
		if( key === 'get' || key === 'set' ){
			continue;
		}
		const prop_type = typeof( this._map[key] );
		options.logFunction( 'key: %s:%s', key, prop_type );
		if( prop_type === 'function' ){
			Object.defineProperty( this, key, { value: Map.prototype[key].bind( this._map ) } );
		} else{
			Object.defineProperty( this, key, { get(){ return this._map[key]; } } );
		}
	}
	annotateThis.call( this );
	return this;
}
TimedCacheMap.prototype.get = function( key ){
	this?.logger?.log( 'TimedCacheMap.prototype.get' );
	var _return = this._map.get( key );
	if( isDefined( _return ) === true ){
		this.accessed = getNowISO();
	}
	return _return;
}
TimedCacheMap.prototype.set = function( key, value ){
	var _return = this._map.set( key, value );
	this.updated = getNowISO();
	return _return;
}

// cno-timed-cache-map.js EOF

