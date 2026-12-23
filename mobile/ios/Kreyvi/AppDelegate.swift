import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = KreyviController()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

final class KreyviController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private let home = URL(string: "https://kreyviapp.com/entrar")!
    private var web: WKWebView!
    private var failedURL: URL?
    private let errorView = UIStackView()
    private func trusted(_ url: URL?) -> Bool {
        guard let url = url, url.scheme == "https", url.port == nil || url.port == 443 else { return false }
        return ["kreyviapp.com","www.kreyviapp.com"].contains(url.host?.lowercased() ?? "")
    }
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red:94/255,green:26/255,blue:43/255,alpha:1)
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.applicationNameForUserAgent = "KreyviNative/1.0"
        config.allowsInlineMediaPlayback = true
        web = WKWebView(frame:.zero,configuration:config)
        web.translatesAutoresizingMaskIntoConstraints = false
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        view.addSubview(web)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo:safe.topAnchor),web.bottomAnchor.constraint(equalTo:safe.bottomAnchor),web.leadingAnchor.constraint(equalTo:safe.leadingAnchor),web.trailingAnchor.constraint(equalTo:safe.trailingAnchor)])
        errorView.axis = .vertical
        errorView.alignment = .center
        errorView.spacing = 16
        errorView.translatesAutoresizingMaskIntoConstraints = false
        let label=UILabel()
        label.text = "No hemos podido abrir Kreyvi. Comprueba tu conexión."
        label.numberOfLines=0; label.textAlignment = .center
        let button=UIButton(type:.system)
        button.setTitle("Reintentar", for:.normal)
        button.addTarget(self,action:#selector(retry),for:.touchUpInside)
        errorView.addArrangedSubview(label); errorView.addArrangedSubview(button)
        view.addSubview(errorView)
        NSLayoutConstraint.activate([errorView.centerYAnchor.constraint(equalTo:safe.centerYAnchor),errorView.leadingAnchor.constraint(equalTo:safe.leadingAnchor,constant:24),errorView.trailingAnchor.constraint(equalTo:safe.trailingAnchor,constant:-24)])
        errorView.isHidden=true
        web.load(URLRequest(url:home))
    }
    @objc private func retry() { errorView.isHidden=true; web.isHidden=false; web.load(URLRequest(url:trusted(failedURL) ? failedURL! : home)) }
    private func external(_ url: URL) {
        if ["https","tel","mailto","geo"].contains(url.scheme ?? "") { UIApplication.shared.open(url) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        if action.targetFrame?.isMainFrame == false { decisionHandler(.allow); return }
        guard let url=action.request.url else { decisionHandler(.cancel); return }
        if trusted(url) { decisionHandler(.allow) }
        else { if action.navigationType == .linkActivated || action.targetFrame == nil { external(url) }; decisionHandler(.cancel) }
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url=navigationAction.request.url { if trusted(url) {webView.load(navigationAction.request)} else {external(url)} }
        return nil
    }
    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { errorView.isHidden=true;web.isHidden=false }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { showError(error) }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { showError(error) }
    private func showError(_ error: Error) {
        let e=error as NSError
        if e.domain==NSURLErrorDomain && e.code==NSURLErrorCancelled {return}
        failedURL=web.url ?? home;web.isHidden=true;errorView.isHidden=false
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision)->Void) {
        let allowed = origin.protocol == "https" && [ "kreyviapp.com","www.kreyviapp.com" ].contains(origin.host.lowercased()) && (origin.port==0 || origin.port==443) && frame.isMainFrame && type == .camera
        decisionHandler(allowed ? .prompt : .deny)
    }
}
