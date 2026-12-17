 

let arr = [2,7,8,12];
let target =9;

function twoSum(arr,target){
    let map = new Map();
    for(i=0;i<arr.length;i++){
        let complement = target-arr[i];
    if(map.has(complement)){
        return [map.get(complement),i];
    }
    map.set(arr[i],i);
}
return [];
}
console.log(twoSum(arr,target));
