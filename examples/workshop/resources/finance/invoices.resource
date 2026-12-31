*** Settings ***
Resource    ../common/checks.resource
Library     Collections

*** Keywords ***
Send Invoice
    [Arguments]    ${total}
    Check Invoice Total    ${total}
    ${queue}=    Create List
    Append To List    ${queue}    ${total}
    Length Should Be    ${queue}    1
