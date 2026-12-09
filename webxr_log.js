// Debug aid for the web build: open the page with ?log in the address and the
// browser's console messages and errors show at the bottom of the page (read
// them after leaving VR). Without ?log it does nothing.
(function () {
	if (!/[?&]log\b/.test(location.search)) return;
	var lines = [];
	var box = null;
	function show() {
		if (!box && document.body) {
			box = document.createElement("pre");
			box.style.cssText = "position:fixed;left:0;bottom:0;width:100%;max-height:50%;overflow:auto;margin:0;" +
				"background:rgba(0,0,0,0.8);color:#8f8;font:14px monospace;z-index:99999;white-space:pre-wrap;pointer-events:none";
			document.body.appendChild(box);
		}
		if (box) box.textContent = lines.join("\n");
	}
	function add(kind, args) {
		var text = Array.prototype.map.call(args, function (a) {
			try { return a instanceof Error ? a.message : String(a); } catch (e) { return "?"; }
		}).join(" ");
		lines.push((kind === "log" ? "" : kind.toUpperCase() + ": ") + text);
		if (lines.length > 80) lines.shift();
		show();
	}
	["log", "info", "warn", "error"].forEach(function (k) {
		var orig = console[k];
		console[k] = function () { add(k, arguments); orig.apply(console, arguments); };
	});
	window.addEventListener("error", function (e) { add("error", [e.message + " (" + e.filename + ":" + e.lineno + ")"]); });
	window.addEventListener("unhandledrejection", function (e) { add("rejected", [e.reason]); });
	document.addEventListener("DOMContentLoaded", show);
	add("log", ["log on: " + navigator.userAgent]);
})();
