const link = document.querySelector('a');
const target = new URL(link.getAttribute('href'), window.location.href);
const fragments = {
	'#security-and-safety': '#safety-and-security',
	'#sicherheit-und-safety': '#safety-und-security',
};

target.search = window.location.search;
target.hash =
	target.pathname.endsWith('/introduction/overview/') &&
	fragments[window.location.hash] !== undefined
		? fragments[window.location.hash]
		: window.location.hash;
window.location.replace(target.href);
