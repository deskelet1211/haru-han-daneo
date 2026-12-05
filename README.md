# 하루 한 단어

매일 일상생활 단어 1개 + 비즈니스 단어 1개를 영어, 독일어, 일본어, 중국어로 배우는 외국어 학습 웹앱입니다.
빌드 도구나 서버, API 키 없이 순수 HTML/CSS/JS로 동작하는 정적 사이트이며, PWA로 휴대폰 홈 화면에 추가해서 오프라인으로도 쓸 수 있습니다.

🔗 **공유 링크**: https://deskelet1211.github.io/haru-han-daneo/

## 실행 방법

### 온라인에서 바로 쓰기
위 공유 링크를 열면 됩니다. 휴대폰에서 열고 브라우저 메뉴에서 "홈 화면에 추가"를 하면 앱처럼 쓸 수 있고, 한 번 열어두면 오프라인에서도 열려요.

### 로컬에서 실행
```bash
python3 -m http.server 8000
```
그 다음 브라우저에서 `http://localhost:8000` 을 열면 됩니다.

같은 와이파이에 연결된 휴대폰에서 보려면, 컴퓨터의 내부 IP 주소로 접속하세요 (예: `http://192.168.x.x:8000`). 내부 IP는 아래 명령으로 확인할 수 있습니다.
```bash
ipconfig        # Windows
ifconfig        # macOS/Linux
```

## 폴더 구조

```
haru-han-daneo/
├── index.html          # 앱 화면
├── manifest.json        # PWA 매니페스트
├── sw.js                 # 서비스 워커 (오프라인 캐싱)
├── css/style.css
├── js/app.js             # 오늘의 단어 계산, 카드 렌더링, 발음, 즐겨찾기 등
├── data/words.json       # 단어 데이터
└── icons/
```

## 단어 추가하는 방법

`data/words.json`의 `words` 배열에 아래 형식으로 항목을 추가하면 됩니다. `id`는 전체에서 겹치지 않게, `category`는 `"daily"` 또는 `"business"`로 지정하세요.

```json
{
  "id": 121,
  "category": "daily",
  "korean": "단어 뜻",
  "en": {
    "word": "word",
    "ipa": "/wɜːrd/",
    "examples": [
      { "text": "Example sentence.", "korean": "예문 해석." },
      { "text": "Another example.", "korean": "또 다른 예문 해석." }
    ]
  },
  "de": {
    "word": "Wort", "article": "das", "plural": "Wörter",
    "examples": [
      { "text": "Beispielsatz.", "korean": "예문 해석." },
      { "text": "Noch ein Beispiel.", "korean": "또 다른 예문 해석." }
    ]
  },
  "ja": {
    "word": "言葉", "reading": "ことば", "romaji": "kotoba",
    "examples": [
      { "text": "例文です。", "reading": "れいぶんです。", "korean": "예문 해석." },
      { "text": "もう一つの例文。", "reading": "もうひとつの れいぶん。", "korean": "또 다른 예문 해석." }
    ]
  },
  "zh": {
    "word": "词", "pinyin": "cí",
    "examples": [
      { "text": "例句。", "pinyin": "Lìjù.", "korean": "예문 해석." },
      { "text": "另一个例句。", "pinyin": "Lìng yí gè lìjù.", "korean": "또 다른 예문 해석." }
    ]
  }
}
```

- 독일어 명사가 아니거나 복수형이 없으면 `"article"`과 `"plural"`을 빈 문자열(`""`)로 두면 됩니다.
- "오늘의 단어"는 `words.json`의 `startDate`를 기준으로 날짜 차이를 각 카테고리 단어 개수로 나눈 나머지로 정해집니다. 단어를 추가하면 전체 단어 개수가 바뀌면서 날짜별 단어가 자동으로 재배치됩니다.

## 다시 배포하는 방법

단어를 추가하거나 코드를 수정한 뒤 아래처럼 `git push`만 하면 GitHub Pages가 자동으로 다시 배포합니다.

```bash
git add -A
git commit -m "단어 추가"
git push
```

몇 분 안에 공유 링크에 반영됩니다.
