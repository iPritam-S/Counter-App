# Counter App

The backend of the counter will only one endpoint.
- we will connct mongodb with it. help us to understand concurrent req concept

## Step 0
- We are building one endpoint `/count`
- One mongodb document storing count
    - As of now, later we can add a sign up signin
- Safe concurrent update using mongo command `$inc`
    - Will learn about this only

## Step 1 - Schema
_id and count: string
 
