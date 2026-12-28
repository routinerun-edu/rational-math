# 초중고 수학

학생이 직접 움직이고 풀면서 배우는 화면입니다.

- `index.html`: 초등, 중등, 고등으로 나눈 첫 화면. 이름과 단원 목록은 `admin/concepts.json`에서 읽습니다.
- `rational-add/`: 유리수의 덧셈과 뺄셈 (풀이 화면, 설명 영상)
- `time-lab/`: 초3 길이와 시간
- `admin/`: 선생님용 수학 개념 관리자 페이지. 개념 목록은 `admin/concepts.json`에 있습니다.

새 단원은 폴더로 만들고, `admin/concepts.json`에 더해 `status`를 `open`으로 바꾸면 첫 화면에 열립니다.
예전 주소(`/?unit=번호`, `/video.html`)는 유리수 챕터로 이어집니다.

학생 기록은 학생이 쓰는 기기에만 저장되고 어디에도 전송되지 않습니다.
