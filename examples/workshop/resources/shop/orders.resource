*** Settings ***
Resource    ../common/checks.resource
Library     String

*** Keywords ***
Place Order
    [Arguments]    ${code}
    ${number}=    Convert To Upper Case    ${code}
    Check Order Number    ${number}
    RETURN    ${number}
