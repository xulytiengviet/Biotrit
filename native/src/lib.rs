//! Portable reference kernel, no dependencies or allocation in the core.
#![no_std]
#![forbid(unsafe_code)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error { Length, Trit, Packed, Activation, NonFinite, Threshold }
pub fn packed_len(n: usize) -> usize { n / 5 + usize::from(n % 5 != 0) }
pub fn pack(input: &[i8], out: &mut [u8]) -> Result<(), Error> {
    if out.len() != packed_len(input.len()) { return Err(Error::Length); }
    if input.iter().any(|&t| !(-1..=1).contains(&t)) { return Err(Error::Trit); }
    out.fill(0);
    for (i,&t) in input.iter().enumerate() { out[i/5] += (t+1) as u8 * 3u8.pow((i%5) as u32); }
    Ok(())
}
pub fn unpack(input: &[u8], out: &mut [i8]) -> Result<(), Error> {
    if input.len() != packed_len(out.len()) { return Err(Error::Length); }
    let n=out.len();
    for (i,&b) in input.iter().enumerate() {
        let digits=core::cmp::min(5,n-i*5);
        if b as u16 >= 3u16.pow(digits as u32) { return Err(Error::Packed); }
    }
    for (i,&b) in input.iter().enumerate() {
        let mut v=b;
        for j in 0..core::cmp::min(5,n-i*5) { out[i*5+j]=(v%3) as i8-1; v/=3; }
    }
    Ok(())
}
pub fn base27(t:[i8;3])->Result<u8,Error>{
    if t.iter().any(|&v| !(-1..=1).contains(&v)){return Err(Error::Trit)}
    Ok((13+9*t[0]+3*t[1]+t[2]) as u8)
}
pub fn base27_inverse(id:u8)->Result<[i8;3],Error>{
    if id>=27{return Err(Error::Trit)}
    Ok([(id/9) as i8-1,(id/3%3) as i8-1,(id%3) as i8-1])
}
pub fn dot_w158a8(w:&[i8],a:&[i8])->Result<i64,Error>{
    if w.len()!=a.len()||w.len()>1_000_000{return Err(Error::Length)}
    let mut acc=0i64;
    for (&x,&y) in w.iter().zip(a){
        if !(-1..=1).contains(&x){return Err(Error::Trit)}
        if y == -128{return Err(Error::Activation)}
        acc+=i64::from(x)*i64::from(y);
    }
    Ok(acc)
}
pub fn quantize(x:&[f32],tau:f32,out:&mut [i8])->Result<f64,Error>{
    if x.is_empty()||x.len()!=out.len()||x.len()>1_000_000{return Err(Error::Length)}
    if !tau.is_finite()||tau<0.0{return Err(Error::Threshold)}
    if x.iter().any(|v|!v.is_finite()||v.abs()>1e20){return Err(Error::NonFinite)}
    let mut sum=0f64;let mut active=0usize;
    for (&v,t) in x.iter().zip(out){*t=if v>tau{1}else if v< -tau{-1}else{0};if *t!=0{sum+=f64::from(v.abs());active+=1;}}
    Ok(if active==0{0.0}else{sum/active as f64})
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn all_codes(){for n in 0..27{assert_eq!(base27(base27_inverse(n).unwrap()),Ok(n));}}
    #[test] fn all_bytes(){for n in 0..243u8{let mut t=[0;5];let mut b=[0];unpack(&[n],&mut t).unwrap();pack(&t,&mut b).unwrap();assert_eq!(b,[n]);}}
    #[test] fn tails(){let mut t=[0;3];assert_eq!(unpack(&[27],&mut t),Err(Error::Packed));assert_eq!(unpack(&[21],&mut t),Ok(()));assert_eq!(t,[-1,0,1]);}
    #[test] fn invalid(){assert_eq!(pack(&[2],&mut[0]),Err(Error::Trit));assert_eq!(dot_w158a8(&[1],&[-128]),Err(Error::Activation));assert_eq!(dot_w158a8(&[1],&[]),Err(Error::Length));}
    #[test] fn kernel(){assert_eq!(dot_w158a8(&[-1,0,1],&[3,99,6]),Ok(3));let mut t=[0;3];assert_eq!(quantize(&[-1.,0.,1.],0.3,&mut t),Ok(1.));assert_eq!(t,[-1,0,1]);}
}
