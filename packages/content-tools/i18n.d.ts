import type en from './i18n/en.json';

type Messages = typeof en;
declare global {
	namespace StarlightApp {
		interface I18n extends Messages {}
	}
}
