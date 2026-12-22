import Capacitor
import StoreKit
import UIKit

/// App Store puanı (`src/lib/degerlendirme.ts`): iOS'un kendi puan penceresi ve App Store'da yorum yazma sayfası.
@objc(DegerlendirmePlugin)
public class DegerlendirmePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DegerlendirmePlugin"
    public let jsName = "Degerlendirme"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "iste", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "yorumSayfasi", returnType: CAPPluginReturnPromise),
    ]

    /// Pencereyi gösterip göstermeyeceğine sistem karar veriyor (yılda en çok üç kez); sonuç bildirilmiyor.
    @objc func iste(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let sahne = self.bridge?.viewController?.view.window?.windowScene {
                if #available(iOS 16.0, *) {
                    AppStore.requestReview(in: sahne)
                } else {
                    SKStoreReviewController.requestReview(in: sahne)
                }
            }
            call.resolve()
        }
    }

    @objc func yorumSayfasi(_ call: CAPPluginCall) {
        guard let appId = call.getString("appId"),
              let adres = URL(string: "https://apps.apple.com/app/id\(appId)?action=write-review")
        else {
            call.reject("appId gerekli")
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(adres) { acildi in
                acildi ? call.resolve() : call.reject("açılamadı")
            }
        }
    }
}
