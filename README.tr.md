# CodeTrace — Interactive C Lab

C ile algoritma ve veri yapıları öğrenmek için 27 dersli görsel eğitim laboratuvarı. Açıklamalar Türkçe, ders adları İngilizcedir.

## Çalıştırma

VS Code'da proje klasörünü aç ve Terminal'de:

```bash
python3 -m http.server 8000
```

http://localhost:8000 adresini aç. Ctrl+C sunucuyu durdurur. npm bağımlılığı gerekmez.

## Kullanım

Sol menüde dersleri arayabilir, girdi değerlerini değiştirebilir ve oynatma hızını ayarlayabilirsin. Çalışma günlüğünde olay türü seçip örneğin Return ve Geri dönüş adımlarına geç. Memory Inspector temsili pointer adreslerini gösterir. Desteklenen derslerde ↓ .c düğmesi, geçerli girdi için tam derlenebilir C örneği oluşturur.

Ağaç girdisinde NULL boş pozisyon belirtir. BST tekrarları atlar. Radix Sort negatif olmayan tam sayılarda, factorial 0–10 aralığında çalışır. Ders içi hızlı C editörü yalnızca traversal şablonunu tanır. Ayrı **C Code Lab** alanında ise kendi C kodunu yazabilir, çalıştırabilir ve her çağrının, pointer’ın, değişkenin ve çıktının nasıl değiştiğini izleyebilirsin. Sınav modu final çıktısını tahmin etmene yardımcı olur.

**C Lab kapsamı:** 32-bit int, tek boyutlu array, temel struct/pointer, fonksiyon ve recursion, if/else, döngüler, return, temel printf, scanf(%d), tek nesne malloc/free. Tam ISO C derleyicisi değildir; gerçek RAM adresi göstermez. Kaynak, işlem, bellek, çağrı, çıktı ve iz sınırları bulunur. Hata mesajları eğitim kapsamına özeldir; son kodunu gerçek C derleyicisiyle de doğrula. Kod tarayıcıda yerel kalır ve son düzenleme yerel depolamada saklanır.

## GitHub

`main` dalına proje klasörünün içindekileri yükle. Settings → Pages → Deploy from a branch → main → / (root) → Save. Site adresini Pages ayarlarından alabilirsin.

## Test

```bash
npm test
```

Node.js 20+ ve C derleyicisi varsa algoritma testleri, C yorumlayıcısı testleri ve dışa aktarılan C dosyalarının gerçek C11 çıktısıyla karşılaştırması çalışır. GitHub Actions yapılandırması da pakette hazırdır.

## 1.3
18 C alıştırması, uç durum testleri, hata açıklaması, bağımsız çözüm ve öğrenme analizi. Native GCC/GDB için [Docker kurulumu](docs/NATIVE.md), gerçek öğrenci testi için [test planı](docs/USABILITY-TEST.md). Tarayıcı sürümü GitHub Pages üzerinde çalışır; native mod yereldir.
