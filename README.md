# 예수병원 감염관리 교육 홈페이지

주소: https://jesushospital.github.io/
(GitHub 저장소: jesushospital/jesushospital.github.io)

## 새 게임을 홈페이지 안에 넣는 방법

1. **원본은 그대로 두기**
   게임 원본은 `C:\dev\hospital\03_게임이름` 같은 번호 폴더에 그대로 둡니다.

2. **공개용 폴더 만들기**
   이 폴더(`00_hospital-home`) 안에 영어 소문자 폴더를 만듭니다. 예: `safegear`
   → 게임 주소가 `https://jesushospital.github.io/폴더이름/` 이 됩니다.

3. **공개용 파일만 복사하기**
   - 그냥 HTML 게임: `index.html`과 게임이 쓰는 `css`, `js`, `assets` 등만 복사합니다.
     작업 메모, 대화 기록(.md), zip, 테스트 파일, 예전 복사본은 넣지 않습니다.
   - React/Vite 등 빌드하는 게임: 주소(`/폴더이름/`)에 맞게 빌드한 결과물(`dist`)만 넣습니다.

4. **개인정보 확인하기**
   환자·직원 실제 정보, 비밀번호, 키가 없는지 확인합니다. 예시는 "가상환자 A"처럼 지어낸 것만 씁니다.

5. **홈페이지 카드 추가하기**
   `index.html`의 `GAMES` 목록에 title, description, url, model을 추가합니다.
   model은 받침대에 올릴 3D 물건입니다. 새 게임은 `"box"`(물음표 상자)로 두면 됩니다.

6. **내 컴퓨터에서 확인하기**
   이 폴더에서 터미널에 `python -m http.server 8000` 을 입력하고
   브라우저에서 http://localhost:8000/ 과 http://localhost:8000/폴더이름/ 을 엽니다.
   (끝낼 때는 터미널에서 Ctrl + C)
   ※ 이 방법으로 `oxquiz`를 열면 영상 되감기(장면 다시 보기)가 처음으로 돌아갑니다. 실제 주소에서는 정상입니다.
     O/X 퀴즈는 `01_blood-exposure-ox-quiz` 폴더에서 `npm run dev`로 확인하세요.

7. **올리기**
   커밋한 뒤 `git push` 하면 1~2분 뒤 실제 주소에 반영됩니다.

## 지금 들어 있는 게임

| 폴더 | 게임 | 원본 |
|---|---|---|
| `safegear/` | SAFE GEAR | `C:\dev\hospital\03_safe-gear` |
| `oxquiz/` | 혈액·체액 노출 예방 O/X 퀴즈 | `C:\dev\hospital\01_blood-exposure-ox-quiz` |
| `csi/` | 감염관리 CSI | `C:\dev\hospital\04_cis-quiz` |

※ FIND HIM 게임은 따로 저장소(jesushospital/findhim)에 있습니다.

## 3D 첫 화면

- `index.html`: 게임 목록과 글자, `home3d.css`: 색과 배치, `home3d.js`: 3D 물건
- `img/`: 느린 컴퓨터에서 3D 대신 보여 주는 그림, `three.min.js`: 3D를 그리는 도구(고치지 않음)
- **예전 홈페이지로 되돌리기:** `_old-home` 안의 `index.html`과 `style.css`를 이 폴더에 덮어쓰고 커밋, push 합니다.
