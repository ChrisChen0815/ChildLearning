"""
奇幻星際幼幼學園 (WonderKids 3D Learning Adventure)
本機伺服器與自動瀏覽器啟動腳本
"""

import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8080

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # 允許跨來源資源共享與防快取
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def main():
    # 切換當前路徑至腳本所在目錄
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(base_dir)

    # 嘗試綁定埠號
    port = PORT
    for attempt in range(5):
        try:
            with socketserver.TCPServer(("", port), Handler) as httpd:
                url = f"http://localhost:{port}/index.html"
                print("=" * 60)
                print(" 🏰 奇幻星際幼幼學園 3D (WonderKids 3D) 伺服器啟動成功！")
                print(f" 🌐 請在瀏覽器中造訪：{url}")
                print(" 💡 專為幼稚園大班量身打造：注音・英語筆順・數學・自然科學")
                print(" 🛑 按下 Ctrl + C 即可停止伺服器")
                print("=" * 60)

                # 自動在預設瀏覽器中開啟
                webbrowser.open(url)
                httpd.serve_forever()
                break
        except OSError:
            print(f"⚠️ 連接埠 {port} 被佔用，嘗試下一個連接埠...")
            port += 1

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n👋 伺服器已安全停止，感謝使用奇幻幼幼學園！")
        sys.exit(0)
