#!/usr/bin/env node

import deriveOptions from './cno-options.js';
import TestNS from './cno-test-matrix.js';
import { assertIsEmpty } from './cno-assert.js';

TestNS.test( 'deriveOptions:success', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'deriveOptions', func: deriveOptions } );
	tm.addCondition( {
		name: 'null-all',
		success: true,
		args: [ null ],
		expected: deriveOptions.STANDARD_OPTIONS
	} );
	tm.addCondition( {
		name: 'no-standard-options',
		success: true,
		args: [ null, null, null, false ],
		expected: ( return_value ) => {
			var _return = false;
			assertIsEmpty( return_value );
			_return = true;
			return _return;
		}
	} );
	tm.addCondition( {
		name: 'noDefaults-customvalue',
		success: true,
		args: [ { noDefaults: 'customFromInput' }, null, null, true ],
		expected: { ...deriveOptions.STANDARD_OPTIONS, noDefaults: 'customFromInput' }
	} );
	tm.addCondition( {
		name: 'noDynamic-customvalueFromDefaults',
		success: true,
		args: [ { noDefaults: 'customFromInput' }, { noDynamic: 'customFromDefaults' }, null, true ],
		expected: { ...deriveOptions.STANDARD_OPTIONS, noDefaults: 'customFromInput', noDynamic: 'customFromDefaults' }
	} );
	tm.addCondition( {
		name: 'dynamicDefaults',
		success: true,
		args: [ { noDefaults: 'customFromInput' }, { noDynamic: 'customFromDefaults' }, ( options ) => {
			return { ...options, noop: 'customFromDynamic' };
		}, true ],
		expected: { ...deriveOptions.STANDARD_OPTIONS, noDefaults: 'customFromInput', noDynamic: 'customFromDefaults', noop: 'customFromDynamic' }
	} );
	await tm.run();
	tm.conditionsMap.clear();
	tm.functionsMap.clear();
	tm.addFunction( { name: 'isOptions', func: deriveOptions.isOptions } );
	tm.addCondition( {
		name: 'success',
		success: true,
		args: [ deriveOptions.STANDARD_OPTIONS ],
		expected: true
	} );
	tm.addCondition( {
		name: 'failure',
		success: true,
		args: [ false ],
		expected: false
	} );
	await tm.run();
} );
