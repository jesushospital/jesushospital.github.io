// 관리자 설정
// 이 파일은 누구나 볼 수 있습니다. 비밀번호나 직원 정보를 적지 마세요.
const CONFIG={
 // 구글 시트에 적히는 게임 이름 (완료현황 탭 1행의 이름과 같아야 합니다)
 gameName:'SAFE GEAR',
 // Apps Script 웹 앱 주소를 따옴표 안에 붙여넣으세요. (끝이 /exec)
 appsScriptUrl:'https://script.google.com/macros/s/AKfycbwfoWt4rCh_xk5g9RvNTv2oo64YqfPAW9w_Ek4pPOy5JRdGdDMQ6XuVKhf7_IgKhULF/exec',
 // 직종별로 몇 개의 미션을 해야 완료로 저장할지 정합니다.
 needed:{'간호사':2,'임상병리사':3,'전공의':3}
}
