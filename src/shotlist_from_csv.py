"""Lấy shotlist mới từ Google Sheet: tải tab shotlist dạng .csv rồi chạy
   python shotlist_from_csv.py duong-dan-file.csv
Ghi đè shotlist_v3.json (bản cũ được giữ ở shotlist_v3.json.bak)."""
import sys, csv, json, shutil
rows = [r for r in csv.reader(open(sys.argv[1], encoding='utf-8-sig', newline=''))]
assert rows and rows[0][0].strip() == 'Mã shot', 'File CSV không phải tab shotlist (ô đầu phải là "Mã shot")'
shutil.copyfile('shotlist_v3.json', 'shotlist_v3.json.bak')
json.dump(rows, open('shotlist_v3.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('đã ghi', len(rows) - 1, 'dòng')
